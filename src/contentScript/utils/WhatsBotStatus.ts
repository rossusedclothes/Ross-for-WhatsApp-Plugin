class WhatsBotStatus {
  isLogin = false
  botReply = 'open'
  authorization = ''
  salesAgent = ''
  phoneFilter = ['']
  sendTranslation =  false
  currentPhone: string | undefined = ''
  salesStatus = "online" // or "offline"

  translation: { [key: string]: string | boolean } = {
    translateMethod: 'GLM-4 Flash',
    sourceLanguage: 'auto',
    targetLanguage: 'zh-Ch',
    autoTranslateIn: false,
    autoTranslateOut: false,
    showOriginal: false,
  }


  constructor() {
    this.getStore()
  }
  reset() {
    this.isLogin = false
    this.botReply = 'open'
    this.authorization = ''
    this.salesAgent = ''
    this.phoneFilter = ['']
    this.sendTranslation = false
    this.currentPhone =undefined
    this.salesStatus = "online"
    this.translation = {
      translateMethod: 'GLM-4 Flash',
      sourceLanguage: 'auto',
      targetLanguage: 'zh-Ch',
      autoTranslateIn: false,
      autoTranslateOut: false,
      showOriginal: false,
    }
  }

  addFilterPhone(phone: string) {
    this.phoneFilter.push(phone)
    this.setStore()
  }

  setLogin(status: boolean) {
    this.isLogin = status
    this.setStore()
  }

  setReplyMode(mode: 'close' | 'open') {
    this.botReply = mode
    this.setStore()
  }

  setStore() {
    chrome.storage.sync.set({ wbs: this })
  }

  getStore() {
    chrome.storage.sync.get(['wbs'], (result) => {
      if (result.wbs) {
        this.isLogin = result.wbs.isLogin ?? false
        this.botReply = result.wbs.botReply ?? 'open'
        this.phoneFilter = Object.values(result.wbs.phoneFilter) ?? []
        this.authorization = result.wbs.authorization ?? ''
        this.salesAgent = result.wbs.salesAgent ?? ''
        this.currentPhone = result.wbs.currentPhone ?? undefined
        this.salesStatus = result.wbs.salesStatus ?? "online"
        this.translation = result.wbs.translation ?? {}
      }
    })
  }

  removeFilterPhone(phone: string): void {
    this.phoneFilter = this.phoneFilter.filter((p) => p !== phone)
  }
}

export const wbs = new WhatsBotStatus()
