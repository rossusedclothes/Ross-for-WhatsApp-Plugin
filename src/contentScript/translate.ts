// 简单缓存，避免重复翻译相同文本
import { wbs } from './utils/WhatsBotStatus'

const translationCache = new Map<string, string>()
let messageObserver: MutationObserver | null = null
export async function observeMessageOut() {
  // disconnect previous observer
  if (messageObserver) {
    messageObserver.disconnect()
    console.log('断开之前的消息监听')
  } else {
    messageObserver = new MutationObserver(handleNewMessageOut)
  }

  // select listens target
  const targetNode = document.querySelector(
    '#main > div.x1n2onr6.x1vjfegm.x1cqoux5.x14yy4lh > div > div.x10l6tqk.x13vifvy.x1o0tod.xupqr0c.x9f619.x78zum5.xdt5ytf.xh8yej3.x5yr21d.x6ikm8r.x1rife3k.xjbqb8w.x1ewm37j > div.x3psx0u.xwib8y2.x1c1uobl.xrmvbpv.xh8yej3.xquzyny.xvc5jky.x11t971q',
  ) as HTMLElement
  var observerOptions = {
    childList: true,
    attributes: false,
    subtree: true,
  }
  if (!targetNode) {
    return
  }
  // start new observe target
  messageObserver.observe(targetNode, observerOptions)
}

function handleNewMessageOut(mutationList: MutationRecord[]) {
  mutationList.forEach((mutation) => {
    switch (mutation.type) {
      case 'childList':
        console.log('A child node has been added or removed.')
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              if (node instanceof Element) {
                if (wbs.translation.autoTranslateOut) {
                  const messageOuts = node.querySelectorAll('.message-out')
                  if (messageOuts.length > 0) {
                    messageOuts.forEach((element: Element) => {
                      console.log('在新增节点中发现 .message-out:', element)
                    })
                    translate(messageOuts)
                  }
                }
                if (wbs.translation.autoTranslateIn) {
                  const messageOuts = node.querySelectorAll('.message-in')
                  if (messageOuts.length > 0) {
                    messageOuts.forEach((element: Element) => {
                      console.log('在新增节点中发现 .message-out:', element)
                    })
                    translate(messageOuts)
                  }
                }
              }
            }
          }
        })
        break
      case 'attributes':
        console.log('The ' + mutation.attributeName + ' attribute was modified.')
        break
    }
  })
}

export const translate = async (messageInList: NodeListOf<Element>): Promise<void> => {
  // const messageInList = document.querySelectorAll('div.message-in')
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
export const translateLanguage = async (text: string): Promise<string> => {
  if (wbs.translation) {
    const param = `${wbs.translation.sourceLanguage}|${wbs.translation.targetLanguage}`
    switch (wbs.translation.translateMethod) {
      case 'GLM-4 Flash':
        return await glm4FlashTranslate(text, param)
      case 'DeepSeek-V3.1-Terminus':
        return await deepseekV3Translate(text, param)
      case 'Google Translate':
        return await googleTranslate(text, param)
      case 'mymemory':
        return await mymemoryTranslate(text)
      default:
        return await glm4FlashTranslate(text, param)
    }
  } else {
    return await glm4FlashTranslate(text, 'en|zh-CN')
  }
}

export const googleTranslate = async (text: string, param: string): Promise<string> => {
  const [sl, tl] = param.split('|')
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=${sl}&tl=${tl}&q=${encodeURIComponent(
    text,
  )}`

  try {
    const res = await fetch(url)
    const data = await res.json()
    const result = data[0].map((item: any[]) => item[0]).join('')
    return result
  } catch (err) {
    console.error('翻译出错：', err)
    throw err
  }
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

export const glm4FlashTranslate = async (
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
          你是翻译外贸助手。
请严格按照我提供的格式进行翻译：\`源语言|目标语言, 待翻译文本\`
直接返回翻译结果，不要包含任何多余解释或附加内容。
示例：输入 \`en|zh-CN, This is a book.\`
输出 \`这是一本书。\`


          `,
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

export const deepseekV3Translate = async (param: string, text: string) => {
  const token = 'sk-zensghrdirwtpeqqulmcgecccpcfepvklzjbwcmrbniclnds' // 替换成你的实际 token
  const response = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'deepseek-ai/DeepSeek-V3.1-Terminus',
      messages: [
        {
          role: 'system',
          content: `
                    你是翻译外贸助手。
请严格按照我提供的格式进行翻译：\`源语言|目标语言, 待翻译文本\`
直接返回翻译结果，不要包含任何多余解释或附加内容。
示例：输入 \`en|zh-CN, This is a book.\`
输出 \`这是一本书。\`
          `,
        },
        {
          role: 'user',
          content: `${param},${text}`,
        },
      ],
    }),
  })

  const data = await response.json()
  // 提取返回内容
  const messageContent = data.choices?.[0]?.message?.content
  return messageContent
}

export const siliconflowTranslate = async (param: string, text: string) => {}
