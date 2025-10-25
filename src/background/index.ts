console.log('background is running')
const WHATSAPP_URL = 'https://web.whatsapp.com' // 建议用 HTTPS 的网页版

function openOrFocusWhatsApp(reason: string) {
  console.log(`检查 WhatsApp 页面是否存在... 原因：${reason}`)

  // 查找所有标签页中是否已有 WhatsApp
  chrome.tabs.query({}, (tabs) => {
    const existingTab = tabs.find((tab) => tab.url && tab.url.includes('whatsapp.com'))

    if (existingTab && existingTab.id) {
      console.log('已找到 WhatsApp 标签页，正在激活...')
      chrome.tabs.update(existingTab.id, { active: true })
      chrome.windows.update(existingTab.windowId!, { focused: true })
    } else {
      console.log(`未找到 WhatsApp 页面，打开新页面：${WHATSAPP_URL}`)
      chrome.tabs.create({ url: WHATSAPP_URL })
    }
  })
}
chrome.runtime.onInstalled.addListener((details) => {
  if (
    details.reason === 'install' ||
    details.reason === 'update' ||
    details.reason === 'chrome_update' ||
    details.reason === 'shared_module_update'
  ) {
    openOrFocusWhatsApp('安装或更新触发')
  }
})



