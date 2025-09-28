import { createApp } from 'vue'
import App from './App.vue'
import './index.css'
import { H } from 'vite/dist/node/types.d-aGj9QkWt'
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
      appElement.style.paddingBottom = '40px'
    } else {
      document.documentElement.appendChild(container)
      document.documentElement.style.paddingTop = '40px'
      document.documentElement.style.paddingBottom = '40px'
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
        observeChatList();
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
        if (node instanceof Element) {
          const tillterDiv = node.querySelector('div._ak8l._ap1_')
          if (tillterDiv?.querySelector("#tags")) return;
          if (tillterDiv) {
            const div = document.createElement('div')
            div.innerHTML = `
            <div id="tags" class="flex flex-wrap gap-1 text-center h-5">
              <button class="open-btn">open 🤖</button>
              <button class="close-btn">close 🤖</button>
            </div>
            `
            if (tillterDiv.hasChildNodes()){
              tillterDiv.insertBefore(div, tillterDiv.firstChild)
            }
          }

        }

      })
    }
  }

  const headerList: HTMLElement | null = document.querySelector('header.x1n2onr6.x9f619.x78zum5.x6s0dn4.xh8yej3.x7j6532.x1j6awrg.x1te75w5.x1iygr5g.x4eaejv.xcock1l.xl9llhp.x1qj619r.x1r9ni5o.xvkby78.x42zw1d.x889kno.x1a8lsjc.xf7dkkf.xv54qhq.x1s928wv.x1h1zc6f.x150wa6m.xstzfhl.x11iowje');
  if (headerList) {
    console.log("聊天头：", headerList?.innerText);
    // headerList.insertAdjacentHTML('beforeend', '<div class="x1n2onr6 x9f619 x78zum5 x6s0dn4 xh8yej3 x7j6532 x1j6awrg x1te75w5 x1iygr5g x4eaejv xcock1l xl9llhp x1qj619r x1r9ni5o xvkby78 x42zw1d x889kno x1a8lsjc xf7d)kf xv54qhq x1s928wv x1h1zc6f x150wa6m xstzfhl x11iowje">自定义dom</div>');
  }
  setTimeout(observeChatList, 1000);
}

document.addEventListener("click", (event:Event) => {
  const target = event.target as HTMLElement;
  if (target.matches("#tags .open-btn")) {
    console.log("open 🤖 被点击", target.closest("div[role=row]"))
  }
  if (target.matches("#tags .close-btn")) {
    console.log("close 🤖 被点击", target.closest("div[role=row]"))
  }
})


