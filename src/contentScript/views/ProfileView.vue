<template>
  <div class="profile-container">
    <!-- 未登录状态 - 显示二维码 + 提示 -->
    <div v-if="!isLoggedIn" class="qr-section">
      <div class="qr-header">
        <h3 class="text-lg font-semibold text-white mb-2">扫码登录 WhatsApp</h3>
      </div>

      <div class="qr-code-container">
        <div class="qr-code">
          <div>
            <canvas class="qr-code" id="canvas"></canvas>
          </div>
        </div>
      </div>

      <div class="qr-tips">
        <div class="tip-item">
          <span class="tip-icon">1</span>
          <span class="tip-text">打开手机 WhatsApp</span>
        </div>
        <div class="tip-item">
          <span class="tip-icon">1</span>
          <span class="tip-text">打开手机 WhatsApp</span>
        </div>
        <div class="tip-item">
          <span class="tip-icon">2</span>
          <span class="tip-text">点击设置 > 已连接的设备</span>
        </div>
        <div class="tip-item">
          <span class="tip-icon">3</span>
          <span class="tip-text">扫描此二维码</span>
        </div>
      </div>
    </div>

    <!-- 已登录状态 - 显示个人信息 -->
    <div v-else class="profile-section">
      <div class="flex flex-row justify-center items-center pb-2">
<!--        <button class="btn btn-primary gap-2" @click="closeAutomationBrowser">-->
<!--          关闭自动化浏览器(暂不可用)-->
<!--        </button>-->
      </div>
      <div class="profile-header">
        <div class="profile-avatar">
          <img :src="userInfo.avatar || defaultAvatar" :alt="userInfo.name" class="avatar-img" />
        </div>
        <div class="profile-info">
          <h3 class="profile-name">{{ userInfo.name || 'WhatsApp 用户' }}</h3>
          <p class="profile-status">
            <span class="status-dot online"></span>
            在线
          </p>
        </div>
      </div>

      <div class="profile-details">
        <div class="detail-item">
          <span class="detail-label">手机号码</span>
          <span class="detail-value">{{ userInfo.phone || '未设置' }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">状态信息</span>
          <span class="detail-value">{{
            userInfo.status || 'Hey there! I am using WhatsApp.'
          }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">最后上线</span>
          <span class="detail-value">{{ userInfo.lastSeen || '刚刚' }}</span>
        </div>

        <div class="detail-item">
          <label class="detail-label" for="work-start">上班时间</label>
          <input
            v-model="userInfo.workStart"
            id="work-start"
            class="detail-input"
            type="time"
            placeholder="请选择上班时间"
          />
        </div>

        <div class="detail-item">
          <label class="detail-label" for="work-end">下班时间</label>
          <input
            v-model="userInfo.workEnd"
            id="work-end"
            class="detail-input"
            type="time"
            placeholder="请选择下班时间"
          />
        </div>
        <label class="py-3 detail-label" for="offline-message">离线留言</label>
        <div class="detail-item">
          <textarea
            v-model="userInfo.offlineMessage"
            class="w-full h-24 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="请输入离线留言"
          ></textarea>
        </div>
      </div>

      <div class="profile-actions">
        <button class="action-btn primary" @click="refreshProfile">
          <span class="btn-icon">🔄</span>
          刷新信息
        </button>
        <!--        <button class="action-btn secondary" @click="logout">-->
        <!--          <span class="btn-icon">🚪</span>-->
        <!--          退出登录-->
        <!--        </button>-->
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, ref } from 'vue'
import QRCode from 'qrcode'
import { setOfflineMessage, setWaPhoneFilter } from '../api/wa'
import { wbs } from '../utils/WhatsBotStatus'
import { ws } from '../utils/ws'
import Toastify from 'toastify-js'

async function fetchQrCode() {
  ws.send('get_qrcode', {})
  // const response: any = await getWaQrCode()
  // if (response?.status === 'ok') {
  //   if (!response.data?.isLogin) {
  //     QRCode.toCanvas(
  //       document.getElementById('canvas'),
  //       response.message,
  //       { toSJISFunc: QRCode.toSJIS },
  //       function (error: unknown) {
  //         if (error) {
  //           console.error(error)
  //         } else {
  //           wbs.setLogin(false)
  //           console.log('success!')
  //         }
  //       },
  //     )
  //   } else {
  //     wbs.setLogin(true)
  //     await setWaPhoneFilter()
  //   }
  // }
  // isLoggedIn.value = wbs.isLogin
}

// 响应式数据
const isLoggedIn = ref(false)
const userInfo = ref<any>({
  name: '',
  phone: wbs.authorization || '未设置',
  status: '',
  avatar: '',
  lastSeen: '',
  workStart: '09:00',
  workEnd: '18:00',
  offlineMessage: '请稍后，我已离开',
})

// 默认头像
const defaultAvatar =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiM0QkY1NjQiLz4KPHN2ZyB4PSI4IiB5PSI4IiB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSI+CjxwYXRoIGQ9Ik0xMiAxMkMxNC4yMDkxIDEyIDE2IDEwLjIwOTEgMTYgOEMxNiA1Ljc5MDg2IDE0LjIwOTEgNCAxMiA0QzkuNzkwODYgNCA4IDUuNzkwODYgOCA4QzggMTAuMjA5MSA5Ljc5MDg2IDEyIDEyIDEyWiIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTEyIDE0QzguNjg2MjkgMTQgNiAxNi42ODYzIDYgMjBIMThDMTggMTYuNjg2MyAxNS4zMTM3IDE0IDEyIDE0WiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+Cjwvc3ZnPgo='

// 加载用户信息
const loadUserInfo = () => {
  // 这里应该从实际的数据源加载用户信息
  chrome.storage.local.set({ userinfo: userInfo.value })
  chrome.storage.local.get(['userinfo']).then((data) => {
    if (data.userinfo) {
      userInfo.value = data.userinfo
    }
  })
  //   发送服务器离线留言
  setOfflineMessage({
    message: userInfo.value.offlineMessage,
  }).then((res) => {
    if (res.status === 'ok') {
      Toastify({
        text: '设置成功',
        duration: 3000,
        gravity: 'top',
        position: 'center',
        style: { background: 'linear-gradient(to right, #00b09b, #96c93d)' },
      }).showToast()
    } else {
      Toastify({
        text: '设置失败,请检查机器人是否开启',
        duration: 3000,
        gravity: 'top',
        position: 'center',
        style: { background: 'linear-gradient(to right, #ff0000, #ff0000)' },
      }).showToast()
    }
  })
}

// 刷新用户信息
const refreshProfile = () => {
  loadUserInfo()
  console.log(userInfo.value)
}

const handel_qrcode = (response: any) => {
  const data = JSON.parse(response.value)
  if (data?.status === 'ok') {
    if (!data.data?.isLogin) {
      QRCode.toCanvas(
        document.getElementById('canvas'),
        data.message,
        { toSJISFunc: QRCode.toSJIS },
        function (error: unknown) {
          if (error) {
            console.error(error)
          } else {
            wbs.setLogin(false)
            console.log('success!')
          }
        },
      )
    } else {
      wbs.setLogin(true)
      setWaPhoneFilter()
    }
  }
  isLoggedIn.value = wbs.isLogin
}

// 退出登录
const logout = () => {
  localStorage.removeItem('whatsapp-login-status')
  isLoggedIn.value = false
  userInfo.value = {
    name: '',
    phone: '',
    status: '',
    avatar: '',
    lastSeen: '',
    workStart: '09:00',
    workEnd: '18:00',
  }
}

let intervalId: ReturnType<typeof setInterval> | undefined

// 组件挂载时检查登录状态
onMounted(async () => {
  chrome.storage.local.get(['userinfo']).then((data) => {
    if (data.userinfo) {
      userInfo.value = data.userinfo
      setOfflineMessage({ message: userInfo.value.offlineMessage })
    }
  })

  // 首次立即拉取
  await fetchQrCode()
  // 每隔13s轮询
  intervalId = setInterval(async () => {
    await fetchQrCode()
  }, 13000)
  ws.on('get_qrcode', handel_qrcode)
})

const closeAutomationBrowser = async () => {

}

onUnmounted(async () => {
  await chrome.storage.local.set({ userinfo: userInfo.value })

  if (intervalId) {
    clearInterval(intervalId)
    intervalId = undefined
  }
  ws.off('get_qrcode', handel_qrcode)
})
</script>

<style scoped>
.profile-container {
  padding: 20px;
  min-height: 400px;
}

/* 二维码区域样式 */
.qr-section {
  text-align: center;
}

.qr-header {
  margin-bottom: 30px;
}

.qr-code-container {
  display: flex;
  justify-content: center;
  margin-bottom: 30px;
}

.qr-code {
  width: 200px;
  height: 200px;
  background: white;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.qr-placeholder {
  text-align: center;
  color: #666;
}

.qr-icon {
  font-size: 48px;
  margin-bottom: 8px;
}

.qr-text {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.qr-subtitle {
  font-size: 12px;
  color: #999;
}

.qr-tips {
  max-width: 300px;
  margin: 0 auto;
}

.tip-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  text-align: left;
}

.tip-icon {
  width: 24px;
  height: 24px;
  background: #4bf564;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  margin-right: 12px;
  flex-shrink: 0;
}

.tip-text {
  font-size: 14px;
  color: #e9edef;
}

/* 个人信息区域样式 */
.profile-section {
  max-width: 400px;
  margin: 0 auto;
}

.profile-header {
  display: flex;
  align-items: center;
  margin-bottom: 30px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.profile-avatar {
  margin-right: 16px;
}

.avatar-img {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #4bf564;
}

.profile-info {
  flex: 1;
}

.profile-name {
  font-size: 18px;
  font-weight: 600;
  color: white;
  margin-bottom: 4px;
}

.profile-status {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #8696a0;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 6px;
}

.status-dot.online {
  background: #4bf564;
}

.profile-details {
  margin-bottom: 30px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 14px;
  color: #8696a0;
  font-weight: 500;
}

.detail-value {
  font-size: 14px;
  color: #e9edef;
  text-align: right;
  max-width: 200px;
  word-break: break-all;
}

.profile-actions {
  display: flex;
  gap: 12px;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.action-btn.primary {
  background: #4bf564;
  color: #111b21;
}

.action-btn.primary:hover {
  background: #3dd55a;
  transform: translateY(-1px);
}

.action-btn.secondary {
  background: rgba(255, 255, 255, 0.1);
  color: #e9edef;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-1px);
}

.btn-icon {
  margin-right: 6px;
  font-size: 16px;
}
</style>
