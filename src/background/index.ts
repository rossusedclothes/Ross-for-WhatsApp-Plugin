console.log('background is running')
const WHATSAPP_URL = 'https://web.whatsapp.com'; // 建议用 HTTPS 的网页版

function openOrFocusWhatsApp(reason: string) {
  console.log(`检查 WhatsApp 页面是否存在... 原因：${reason}`);

  // 查找所有标签页中是否已有 WhatsApp
  chrome.tabs.query({}, (tabs) => {
    const existingTab = tabs.find(tab =>
      tab.url && tab.url.includes('whatsapp.com')
    );

    if (existingTab && existingTab.id) {
      console.log('已找到 WhatsApp 标签页，正在激活...');
      chrome.tabs.update(existingTab.id, { active: true });
      chrome.windows.update(existingTab.windowId!, { focused: true });
    } else {
      console.log(`未找到 WhatsApp 页面，打开新页面：${WHATSAPP_URL}`);
      chrome.tabs.create({ url: WHATSAPP_URL });
    }
  });
}
chrome.runtime.onInstalled.addListener((details) => {
  if (
    details.reason === "install" ||
    details.reason === "update" ||
    details.reason === "chrome_update" ||
    details.reason === "shared_module_update"
  ) {
    openOrFocusWhatsApp("安装或更新触发");
  }
});



// chrome.runtime.onInstalled.addListener(() => {
//   chrome.contextMenus.create({
//     id: 'openSidePanel',
//     title: 'Open side panel',
//     contexts: ['all']
//   });
// });

// chrome.contextMenus.onClicked.addListener((info, tab:any) => {
//   if (info.menuItemId === 'openSidePanel') {
//     // This will open the panel in all the pages on the current window.
//     chrome.sidePanel.open({ windowId: tab.windowId });
//   }
// });

// click action open sidepanel
// chrome.sidePanel
//   .setPanelBehavior({ openPanelOnActionClick: true })
//   .catch((error) => console.error(error))

// open sidepanel on whatsapp.com
// chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
//   if (!tab.url) return;
//   const url = new URL(tab.url);
//   // Enables the side panel on google.com
//   if (url.hostname.includes(GOOGLE_ORIGIN)) {
//     await chrome.sidePanel.setOptions({
//       tabId,
//       path: 'sidepanel.html',
//       enabled: true
//     });
//   } else {
//     // Disables the side panel on all other sites
//     await chrome.sidePanel.setOptions({
//       tabId,
//       enabled: false
//     });
//   }
// });


window.addEventListener('message', (event) => {
  // 为安全起见，检查来源
  if (event.source !== window) return;
  const data = event.data;
  if (!data || data.__FROM_PAGE__ !== 'EXT_CMD') return;

  console.log('[EXT] got postMessage', data.payload);
  chrome.runtime.sendMessage({ type: 'console_cmd', payload: data.payload });
});
