export const translate = async (): Promise<void> => {
  const messageInList = document.querySelectorAll('div.message-in ')
  for (let i = 0; i < messageInList.length; i++) {
    const spanList = messageInList[i].querySelectorAll(
      'span._ao3e.selectable-text.copyable-text span',
    )
    var translateText = ''
    for (let j = spanList.length - 1; j <= 0; j--) {
      const spanText = spanList.item(j) as HTMLElement
      if (!spanText) continue
      if (spanText.classList && spanText.classList.contains('translate-text')) continue
      if (spanText) {
        const text = spanText.innerText
        if (text && text.length >= 5) {
          translateText +=  translateLanguage(text)
          // 添加类名
          spanText.classList.add('translate-text')
        }
      }
    }
    const lastSpanTextElement = spanList.item(spanList.length - 1) as HTMLElement
    lastSpanTextElement.innerText = `
    ${lastSpanTextElement.innerText}\n\n
     ---------------------翻译----------------------
    ${translateText}
    `
  }
}


//
const translateLanguage = async (text: string): Promise<string> => {
  return await mymemoryTranslate(text)
}

// Lara 翻译
export const mymemoryTranslate = async (text: string,param:string = 'en|en-CN'): Promise<string> => {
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

export const googleTranslate= async (text: string): Promise<string> => {
  const response = await fetch(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&sl=auto&langpair=en|zh-CN`,
  )
  const data = await response.json()
  if (data.responseData) {
    return data.responseData.translatedText
  } else {
    return 'error'
  }
}
