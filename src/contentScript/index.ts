import { createApp } from 'vue'
import App from './App.vue'
import '../index.css'
import 'toastify-js/src/toastify.css'
import { wbs } from './utils/WhatsBotStatus'
import { setPhoneFilter } from './api/wa'
import { observeMessageOut } from './translate'
import { ws } from './utils/ws'

console.info('contentScript is running')
ws.connect('ws://127.0.0.1:8000/api/ws')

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
  if (typeof window.require !== 'undefined' && window.require("WAWebCollections")) {
    window.Store = Object.assign({}, window.require('WAWebCollections'))
    console.log('Store injected successfully')
  }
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
   * 获取当前聊天手机号码或者昵称
   * */
  const currentPhone = document.querySelector(
    'div[tabindex="0"][data-tab="6"] span[dir="auto"][style="min-height: 0px;"]',
  ) as HTMLElement
  if (currentPhone) {
    wbs.currentPhone = currentPhone.innerText
    console.log('当前手机号码：', wbs.currentPhone)
  }
  ws.send('filter_phone', {
    phoneNumber: wbs.phoneFilter.join(','),
  })

  /**
   * 【监听聊天列表】
   * const chatList = document.querySelector("div[aria-label='聊天列表']")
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
  setTimeout(observeChatList, 1500)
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

document.addEventListener(
  'click',
  (event: Event) => {
    const target = event.target as HTMLElement
    if (target.matches('#tags .togger-bot-btn  ')) {
      // 得到父节点
      const parent: HTMLElement | null = target.closest('div[role=row]')
      const texts = parent?.innerText.split('\n') as string[]
      if (texts && texts.length > 1) {
        const phone_number = texts[1]
        const isInFilter = wbs.phoneFilter.some((number) => number === phone_number)
        if (isInFilter) {
          wbs.phoneFilter = wbs.phoneFilter.filter((number) => number !== phone_number)
          setPhoneFilter().then((res) => {
            if (res) {
              // 移除
              // wbs.phoneFilter = wbs.phoneFilter.filter((number) => number !== phone_number)
              target.style.backgroundColor = 'darkred'
              target.innerText = 'close 🤖'
            }
          })
        } else {
          // 添加
          wbs.addFilterPhone(phone_number)
          setPhoneFilter().then((res) => {
            if (res) {
              // wbs.addFilterPhone(phone_number)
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
    // processTranslate()
  },
  true,
)

function processTranslate() {
  const buttonBar = document.querySelector('div.x100vrsf.x1vqgdyp.x78zum5.x6s0dn4.xpvyfi4')
  if (buttonBar) {
    const buttonBar = document.querySelector('div.x100vrsf.x1vqgdyp.x78zum5.x6s0dn4.xpvyfi4')
    if (buttonBar) {
      // 检查是否已存在翻译按钮
      if (document.querySelectorAll("div[translate='yes']").length > 0) {
        return
      }
      // 创建新按钮容器
      const newButtonContainer = document.createElement('div')
      newButtonContainer.setAttribute('translate', 'yes')
      newButtonContainer.className = 'x100vrsf x1vqgdyp x78zum5 x6s0dn4 xpvyfi4'

      // 创建按钮
      const button = document.createElement('button')
      button.className =
        'xjb2p0i xk390pu x1ypdohk xjbqb8w x972fbf x10w94by x1qhh985 x14e42zd x78zum5 xh8yej3 x5yr21d x6s0dn4 xl56j7k x1c9tyrk xeusxvb x1pahc9y x1ertn4p xlkovuz xzwifym x16j0l1c x1y1aw1k xf159sx xwib8y2 xmzvs34 x1ry1tff xtnn1bt x9v5kkp xmw7ebm xrdum7p'
      button.setAttribute('tabindex', '0')
      button.setAttribute('data-tab', '10')
      button.setAttribute('title', '翻译')
      button.setAttribute('type', 'button')

      // 添加 SVG 图标
      button.innerHTML = `
      <span aria-hidden="true" data-icon="translate">
         <svg t="1759905096757" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1595" width="16" height="16"><path d="M938.666667 981.333333c-17.066667 0-29.866667-8.533333-38.4-25.6l-59.733334-119.466666h-277.333333l-59.733333 119.466666c-8.533333 21.333333-34.133333 29.866667-55.466667 17.066667-25.6-8.533333-34.133333-34.133333-21.333333-51.2l72.533333-140.8 145.066667-290.133333c12.8-21.333333 34.133333-38.4 59.733333-38.4s46.933333 12.8 59.733333 38.4l145.066667 290.133333 72.533333 140.8c8.533333 21.333333 0 46.933333-17.066666 55.466667-12.8 4.266667-17.066667 4.266667-25.6 4.266666z m-332.8-226.133333h192l-98.133334-192-93.866666 192zM85.333333 844.8c-17.066667 0-29.866667-8.533333-38.4-25.6-8.533333-21.333333 0-46.933333 21.333334-55.466667 93.866667-46.933333 179.2-110.933333 247.466666-187.733333-46.933333-64-85.333333-128-110.933333-192-8.533333-21.333333 4.266667-46.933333 25.6-55.466667 21.333333-8.533333 46.933333 4.266667 55.466667 25.6 21.333333 51.2 46.933333 102.4 81.066666 149.333334 59.733333-85.333333 102.4-179.2 128-281.6H85.333333c-25.6 0-42.666667-17.066667-42.666666-42.666667s17.066667-42.666667 42.666666-42.666667h243.2V85.333333c0-25.6 17.066667-42.666667 42.666667-42.666666s42.666667 17.066667 42.666667 42.666666v51.2h238.933333c25.6 0 42.666667 17.066667 42.666667 42.666667s-17.066667 42.666667-42.666667 42.666667h-68.266667c-25.6 128-85.333333 247.466667-162.133333 349.866666l25.6 25.6c17.066667 17.066667 17.066667 42.666667 0 59.733334-17.066667 17.066667-42.666667 17.066667-59.733333 0l-17.066667-17.066667c-72.533333 81.066667-162.133333 149.333333-264.533333 200.533333-8.533333 0-17.066667 4.266667-21.333334 4.266667z" fill="#374151" p-id="1596"></path></svg>
      </span>
    `

      // 添加事件监听
      button.addEventListener('click', handelNewDivClick)

      // 将按钮添加到容器
      newButtonContainer.appendChild(button)

      // 正确插入到 DOM
      buttonBar.parentNode?.insertBefore(newButtonContainer, buttonBar.parentNode?.firstChild)
    }
  }
}

function handelNewDivClick(e: Event) {
  console.log('handelNewDivClick', e)
}
