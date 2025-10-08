import { createApp } from 'vue'
import App from './App.vue'
import '../index.css'
import { wbs } from './utils/WhatsBotStatus'
import { setPhoneFilter } from './api/wa'
import { observeMessageOut } from './translate'

console.info('contentScript is running')

// 等待WhatsApp主界面加载完成
function waitForWhatsAppMainPage(): Promise<void> {
  return new Promise<void>((resolve) => {
    // 检查是否存在WhatsApp主界面的标志性元素
    const isMainPageLoaded = () => {
      // WhatsApp Web主界面通常包含以下元素之一:
      // 1. 聊天面板 (例如包含[data-testid="chat-list"]的元素)
      // 2. 导航栏 (例如包含[data-testid="navbar"]的元素)
      // 3. 应用容器 (例如包含#app的元素，且其内部有实际内容)
      const appElement = document.getElementById('app')
      if (!appElement) return false

      // 检查app元素是否包含实际内容(而不是登录页面)
      const chatList = appElement.querySelector('[data-testid="chat-list"]')
      const navbar = appElement.querySelector('[data-testid="navbar"]')
      const mainPageElements = appElement.querySelectorAll('._aigs, ._ak_k, ._aigv') // WhatsApp Web的一些主界面类名
      console.log('正在检查WhatsApp主界面加载完成')
      return chatList || navbar || mainPageElements.length > 0
    }

    // 如果已经加载完成，直接resolve
    if (isMainPageLoaded()) {
      console.log('WhatsApp主界面加载完成,加载UI')
      resolve()
      return
    }

    // 否则，定期检查直到加载完成
    const interval = setInterval(() => {
      if (isMainPageLoaded()) {
        clearInterval(interval)
        resolve()
      }
    }, 1000) // 每秒检查一次
  })
}

function initialize(): void {
  const containerId = 'crx-vue-root'
  let container = document.getElementById(containerId)
  if (!container) {
    container = document.createElement('div')
    // 给上样式
    container.style.cssText = `
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      z-index: 999999;
    `
    container.id = containerId
    const appElement = document.getElementById('app')
    if (appElement) {
      appElement.insertBefore(container, appElement.firstChild)
      appElement.style.paddingTop = '40px'
      // appElement.style.paddingBottom = '40px'
    } else {
      document.documentElement.appendChild(container)
      document.documentElement.style.paddingTop = '40px'
      // document.documentElement.style.paddingBottom = '40px'
    }
  }
  if (!container.hasChildNodes()) {
    const app = createApp(App)

    app.mount(container)
  }
}

function onReady(callback: () => void): void {
  waitForWhatsAppMainPage()
    .then(() => {
      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        callback()
        observeChatList()
        return
      }
      document.addEventListener('DOMContentLoaded', callback, { once: true })
    })
    .catch(() => {
      console.log('WhatsApp主界面加载失败')
    })
}

onReady(initialize)
function observeChatList() {
  /**
  const chatList = document.querySelector("div[aria-label='聊天列表']")
   */
  const chatList = document.querySelector("div[aria-label='聊天列表']")
  if (chatList) {
    const chatListNodes = chatList.childNodes
    if (chatListNodes.length >= 1) {
      chatListNodes.forEach((node) => {
        node.addEventListener('click', (e) => {
          observeMessageOut()
        })
        if (node instanceof Element) {
          const tillterDiv = node.querySelector('div._ak8l._ap1_') as HTMLElement
          if (tillterDiv?.querySelector('#tags')) {
            var texts = tillterDiv.innerText.split('\n') as string[]
            if (texts && texts.length >= 2) {
              const phone = texts[1]
              const toggerBotBtn = tillterDiv.querySelector('.togger-bot-btn') as HTMLElement
              // 如果手机号包含在列表里面
              if (wbs.phoneFilter.includes(phone)) {
                toggerBotBtn.style.backgroundColor = '#3cd2cd'
                toggerBotBtn.innerText = 'Open 🤖'
              } else {
                toggerBotBtn.style.backgroundColor = 'darkred'
                toggerBotBtn.innerText = 'close 🤖'
              }
            }
            // console.log('tillterDiv:',tillterDiv.innerText.split("\n")[1])
            return
          }
          if (tillterDiv) {
            const div = document.createElement('div')
            div.innerHTML = `
            <div id="tags" class="flex flex-wrap gap-1 text-center h-5 justify-end">
              <button class="togger-bot-btn crx-tab-button h-[20px] px-2.5 rounded-md border border-white/10 bg-white/10 text-xs transition-all duration-150 hover:bg-white/20"
               style="background: darkred">close 🤖</button>
            </div>
            `
            if (tillterDiv.hasChildNodes()) {
              tillterDiv.insertBefore(div, tillterDiv.firstChild)
            }
          }
        }
      })
    }
  }

  const headerList: HTMLElement | null = document.querySelector(
    'div.x78zum5xdt5ytf.x1iyjqo2.xl56j7k.xeuugli.xtnn1bt.x9v5kkp.xmw7ebm.xrdum7p',
  )
  if (headerList) {
    console.log('聊天头：', headerList?.innerText)
    // headerList.insertAdjacentHTML('beforeend', '<div class="x1n2onr6 x9f619 x78zum5 x6s0dn4 xh8yej3 x7j6532 x1j6awrg x1te75w5 x1iygr5g x4eaejv xcock1l xl9llhp x1qj619r x1r9ni5o xvkby78 x42zw1d x889kno x1a8lsjc xf7d)kf xv54qhq x1s928wv x1h1zc6f x150wa6m xstzfhl x11iowje">自定义dom</div>');
  }
  setTimeout(observeChatList, 3000)
}

const updateChatListButtons = () => {
  const chatList = document.querySelector("div[aria-label='聊天列表']")
  if (!chatList) return

  const chatListNodes = Array.from(chatList.childNodes)

  chatListNodes.forEach((node) => {
    if (!(node instanceof Element)) return

    const tillterDiv = node.querySelector('div._ak8l._ap1_') as HTMLElement
    if (!tillterDiv) return

    // 检查是否已存在按钮
    const existingTags = tillterDiv.querySelector('#tags')
    const texts = tillterDiv.innerText.split('\n')

    if (existingTags) {
      // 更新现有按钮状态
      if (texts.length >= 2) {
        const phone = texts[1].trim()
        const toggleBtn = existingTags.querySelector('.togger-bot-btn') as HTMLElement

        if (toggleBtn) {
          const isFiltered = wbs.phoneFilter.includes(phone)
          toggleBtn.style.backgroundColor = isFiltered ? '#3cd2cd' : 'darkred'
          toggleBtn.textContent = isFiltered ? 'open 🤖' : 'close 🤖'
        }
      }
    } else {
      // 创建新按钮
      const div = document.createElement('div')
      div.innerHTML = `
        <div id="tags" class="flex flex-wrap gap-1 text-center h-5 justify-end">
          <button class="togger-bot-btn crx-tab-button h-[20px] px-2.5 rounded-md border border-white/10 bg-white/10 text-xs transition-all duration-150 hover:bg-white/20"
           style="background: darkred">close 🤖</button>
        </div>
      `

      tillterDiv.prepend(div)

      // 添加点击事件
      const toggleBtn = div.querySelector('.togger-bot-btn') as HTMLElement
      if (toggleBtn && texts.length >= 2) {
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation()
          const phone = texts[1].trim()
          const isFiltered = wbs.phoneFilter.includes(phone)

          if (isFiltered) {
            wbs.removeFilterPhone(phone)
            toggleBtn.style.backgroundColor = 'darkred'
            toggleBtn.textContent = 'close 🤖'
          } else {
            wbs.addFilterPhone(phone)
            toggleBtn.style.backgroundColor = '#3cd2cd'
            toggleBtn.textContent = 'open 🤖'
          }

          console.log(`📱 ${phone} ${isFiltered ? '移除' : '添加'}过滤`, wbs.phoneFilter)
        })
      }
    }
  })
}
let isProcessing = false

document.addEventListener('click', (event: Event) => {
  const target = event.target as HTMLElement
  if (target.matches('#tags .togger-bot-btn  ')) {
    // 得到父节点
    const parent: HTMLElement | null = target.closest('div[role=row]')
    const texts = parent?.innerText.split('\n') as string[]
    if (texts && texts.length > 1) {
      const phone_number = texts[1]
      const isInFilter = wbs.phoneFilter.some((number) => number === phone_number)
      if (isInFilter) {
        setPhoneFilter().then((res) => {
          if (res) {
            wbs.phoneFilter = wbs.phoneFilter.filter((number) => number !== phone_number)
            target.style.backgroundColor = 'darkred'
            target.innerText = 'close 🤖'
          }
        })
      } else {
        setPhoneFilter().then((res) => {
          if (res) {
            wbs.addFilterPhone(phone_number)
            setPhoneFilter()
            target.style.backgroundColor = '#3cd2cd'
            target.innerText = 'open 🤖'
          }
        })
      }
      console.log('当前过滤列表:', wbs.phoneFilter)
    }

    return
  }


  const sendButton = document.querySelector('[data-tab="11"][aria-label="发送"]') as HTMLElement
  if (sendButton && (sendButton === target || sendButton.contains(target))) {
    console.log('🎯 拦截到发送按钮的左键点击')
    replaceSpanText()
    sendButton.click()
    return
  }
},true)

function replaceSpanText() {
  const span = document.querySelector('.selectable-text.copyable-text.xkrh14z') as HTMLElement
  if (span) {
    console.log('原始文本:', span.innerText)
    // 替换文本内容
    span.textContent = '测试文本'
    console.log('替换后的文本:', span.innerText)
  } else {
    console.log('未找到目标 span 元素')
  }
}
