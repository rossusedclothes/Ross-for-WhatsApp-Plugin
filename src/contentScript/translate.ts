// 简单缓存，避免重复翻译相同文本
const translationCache = new Map<string, string>()

export const translate = async (): Promise<void> => {
  const messageInList = document.querySelectorAll('div.message-in ')
  for (let i = messageInList.length - 1; i >= 0; i--) {
    const msgEl = messageInList[i] as HTMLElement
    const spanList = msgEl.querySelectorAll('span._ao3e.selectable-text.copyable-text span')
    if (!spanList || spanList.length === 0) continue

    // 找到一个合适的容器来插入翻译区（优先放在最后一个 span 的父节点内）
    const lastSpan = spanList.item(spanList.length - 1) as HTMLElement | null
    const containerRoot = lastSpan?.parentElement ?? msgEl

    // 创建 / 复用 翻译结果区
    let translateDiv = containerRoot.querySelector('.translate-result') as HTMLElement | null
    if (!translateDiv) {
      translateDiv = document.createElement('div')
      translateDiv.className = 'translate-result'
      translateDiv.style.whiteSpace = 'pre-wrap'
      translateDiv.innerHTML =
        '<div class="translate-header">---------------------翻译----------------------</div>'
      containerRoot.insertAdjacentElement('beforeend', translateDiv)
    }

    // 列表容器用于按顺序放占位
    let listContainer = translateDiv.querySelector('.translate-list') as HTMLElement | null
    if (!listContainer) {
      listContainer = document.createElement('div')
      listContainer.className = 'translate-list'
      translateDiv.appendChild(listContainer)
    }

    const placeholders: HTMLElement[] = []
    const promiseList: Promise<{ text: string; translated: string }>[] = []

    // 使用正向顺序（从上到下）创建占位并发起请求
    for (let idx = 0; idx < spanList.length; idx++) {
      const span = spanList.item(idx) as HTMLElement | null
      if (!span) continue
      if (span.classList.contains('translate-text')) continue // 跳过已翻译标记
      const text = span.innerText?.trim()
      if (!text || text.length < 5) continue

      // 标记避免重复翻译
      span.classList.add('translate-text')

      // 创建占位（保持顺序）
      const ph = document.createElement('div')
      ph.className = 'translate-item'
      ph.textContent = '翻译中...'
      listContainer.appendChild(ph)
      placeholders.push(ph)

      // 发起翻译（先检查缓存）
      const p = (async () => {
        if (translationCache.has(text)) {
          return { text, translated: translationCache.get(text)! }
        }
        try {
          const translated = await translateLanguage(text)
          translationCache.set(text, translated)
          return { text, translated }
        } catch (err) {
          return { text, translated: `翻译失败: ${text}` }
        }
      })()

      promiseList.push(p)
    }

    // 将每个 promise 的结果填回对应的占位（按占位索引）
    promiseList.forEach((p, idx) => {
      p.then((res) => {
        // 防御性检查
        if (placeholders[idx]) {
          placeholders[idx].textContent = res.translated
        }
      })
    })
  }
}

// 翻译调用封装（保持你原来的实现）
const translateLanguage = async (text: string): Promise<string> => {
  return await Glm4FlashTranslate(text, 'en|zh-CN')
}

// mymemory API（与你原实现一致）
export const mymemoryTranslate = async (
  text: string,
  param: string = 'en|en-CN',
): Promise<string> => {
  const response = await fetch(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&sl=auto&langpair=${param}`,
  )
  const data = await response.json()
  if (data.responseData) {
    return data.responseData.translatedText
  } else {
    return 'error'
  }
}

export const Glm4FlashTranslate = async (
  text: string,
  param: string = 'en|en-CN',
): Promise<string> => {
  const token = 'd74cdb740ec247fc8602aad767c91c0a.tbkBrq3YwOPl3K48'
  const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      model: 'GLM-4V-Flash',
      messages: [
        {
          role: 'system',
          content: `
        你是翻译外贸助手请根据我给你的格式翻译成对应的语言,直接返回翻译的内容无法其他多余的意思
        示例：en|zh-CH,英文成中文`,
        },
        {
          role: 'user',
          content: `${param},${text}`,
        },
      ],
      temperature: 0.6,
      max_tokens: 1024,
    }),
  })
  const data = await response.json()
  if (data) {
    return data.choices[0].message.content
  } else {
    return ''
  }
}
