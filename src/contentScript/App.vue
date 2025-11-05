<template>
  <div>
    <TopTabs @select="onSelect" />
    <popup></popup>
    <QuestionAnswer :display="qaDisplay"></QuestionAnswer>
    <ReBotFabButton></ReBotFabButton>
    <!--    通知-->
    <div
      style="position: fixed; top: 6%; left: 10%; background-color: rgba(0, 0, 0, 0.5)"
      class="rounded-2xl"
    >
      <nav>
        <!--        <button class="btn" v-if="dialog" @click="openDialog">关闭通知</button>-->
        <!--        <button class="btn btn-primary" v-else @click="openDialog">打开通知</button>-->
      </nav>
    </div>
    <div
      class="rounded"
      style="
        position: fixed;
        top: 5%;
        left: 40%;
        width: 40rem;
        height: 20rem;
        background-color: rgba(0, 0, 0, 0.5);
        pointer-events: none;
        overflow: auto;
      "
      :style="{
        'pointer-events': dialog ? 'auto' : 'none',
      }"
      v-if="dialog"
    >
      <div class="flex justify-between items-center text-white text-2xl">
        <span></span>
        <span>👓通知 ({{ notifyMessage.length }})</span>
        <span @click="openDialog">❌</span>
      </div>
      <div class="flex justify-center items-start">
        <div class="flex flex-col">
          <div
            style="background-color: green"
            class="flex items-center justify-between m-2 h-6 px-2.5 rounded-md border border-white/10 bg-white/10"
            v-for="(notify, index) in notifyMessage"
            :key="notify.value"
          >
            <span
              class="hover:scale-110"
              @click="
                () => {
                  notifyMessage.splice(index, 1)
                  setStore()
                }
              "
              >❌</span
            >
            <button
              class="text-white transition-all duration-150 hover:scale-105"
              @click="copyToClipboard(notify.value)"
            >
              {{ notify.label }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" name="App">
import { onMounted, onUnmounted, ref } from 'vue'
import TopTabs from './TopTabs.vue'
import Popup from './componses/Popup.vue'
import { wbs } from './utils/WhatsBotStatus'
import { ws } from './utils/ws'
import { copyToClipboard } from './utils/common'
import QuestionAnswer from './componses/QuestionAnswer.vue'
import ReBotFabButton from './componses/ReBotFabButton.vue'

const activeTab = ref<'overview' | 'contacts' | 'automation' | 'settings'>('overview')

function onSelect(key: 'overview' | 'contacts' | 'automation' | 'settings') {
  activeTab.value = key
}

const dialog = ref(false)
const notifyMessage = ref<Array<any>>([])

const qaDisplay = ref(false)

function listenerReply(response: any) {
  console.log(response)
  const data = JSON.parse(response.value)
  console.log(data)
  if (data && data.status === 200) {
    notifyMessage.value.push({
      label: data.message,
      value: data.data.user_id,
    })
    setStore()
  } else {
    notifyMessage.value.push({
      label: data.message,
      value: '无效内容',
    })
  }
}
function listenerFilterPhone(response: any) {
  const data = JSON.parse(response.value)
  console.log('listenerFilterPhone', data)
  if (data && data.filter_phone) {
    wbs.phoneFilter = data.filter_phone
    console.log('data.filter_phone ', data.filter_phone)
  }
}

const openDialog = () => {
  dialog.value = !dialog.value
}

const setStore = () => {
  chrome.storage.local.set({ notifyMessage: notifyMessage.value })
}

const loading = () => {
  chrome.storage.local.get('notifyMessage', (data) => {
    if (data.notifyMessage) {
      notifyMessage.value = Object.values(data.notifyMessage)
    }
  })
}

const injectNotifyButton = () => {
  console.log('injectNotifyButton')
  const SELECTOR = 'span[aria-hidden="false"][aria-label="WhatsApp"]'
  const INJECT_ATTR = 'data-wapp-injected'
  const target = document.querySelector(SELECTOR)
  if (target.querySelector(`[${INJECT_ATTR}="true"]`)) return
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.textContent = '打开通知'
  btn.setAttribute(INJECT_ATTR, 'true')
  btn.setAttribute('aria-label', '打开通知')
  btn.style.cssText = [
    'padding:6px 10px',
    'font-size:12px',
    'border-radius:6px',
    'border: none',
    'cursor: pointer',
    'background: linear-gradient(90deg, #25D366, #128C7E)',
    'color: #fff',
    'box-shadow: 0 2px 6px rgba(0,0,0,0.25)',
    'margin-right:6px',
    'outline: none',
    'user-select: none',
    'display: inline-flex',
    'align-items: center',
    'gap:8px',
  ].join(';')
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      btn.click()
    }
  })
  btn.addEventListener('click', async (e) => {
    e.stopPropagation()
    dialog.value = !dialog.value
    if (dialog.value) {
      btn.textContent = '关闭通知'
    } else {
      btn.textContent = '打开通知'
    }
  })
  if (target) {
    target.insertBefore(btn, target.firstChild)
  }
}

const intjeter = () => {
  document.querySelector('')
}

onMounted(() => {
  injectNotifyButton()
  ws.on('reply', listenerReply)
  ws.on('filter_phone', listenerFilterPhone)
  loading()
})

onUnmounted(() => {
  ws.off('reply', listenerReply)
  ws.off('filter_phone', listenerFilterPhone)
  wbs.setStore()
})
</script>

<style scoped>
/* 保持容器透明，不干扰页面布局 */
</style>
