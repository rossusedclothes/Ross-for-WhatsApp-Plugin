class WhatsBotStatus {
  isLogin = false
  botReply = 'close'
  phoneFilter = ['']
  // 翻译来源
  translSource= false
  // 翻译输出 =
  translOut=false
  // 发送翻译
  transEnd=false

  constructor() {
    this.getStore()
    // chrome.storage.sync.get(['wbs'], (result) => {
    //   if (result.wbs) {
    //     this.isLogin = result.wbs.isLogin ?? false
    //     this.botReply = result.wbs.botReply ?? 'close'
    //     this.phoneFilter = result.wbs.phoneFilter ?? []
    //     this.translSource = result.wbs.translSource ?? false
    //     this.translOut = result.wbs.translOut ?? false
    //     this.transEnd = result.wbs.transEnd ?? false
    //   }
    // })
  }
  reset() {
    this.isLogin = false
    this.botReply = 'close'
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
        this.botReply = result.wbs.botReply ?? 'close'
        this.phoneFilter = result.wbs.phoneFilter ?? []
        this.translSource = result.wbs.translSource ?? false
        this.translOut = result.wbs.translOut ?? false
        this.transEnd = result.wbs.transEnd ?? false
      }
    })
  }

  removeFilterPhone(phone: string): void {
    this.phoneFilter = this.phoneFilter.filter(p => p !== phone);
  }
}

export const wbs = new WhatsBotStatus()
