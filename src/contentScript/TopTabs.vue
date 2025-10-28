<template>
  <div class="max-h-96">
    <!-- 顶部标签栏 -->
    <div
      id="crx-injected-top-tabs"
      class="fixed inset-x-0 top-0 h-10 flex items-center justify-between gap-2 px-3 text-white z-[2147483646] shadow-lg bg-gray-900 backdrop-blur-sm"
    >
      <div class="flex items-center space-x-2 justify-center text-center">
        <input
          v-model="authorization"
          class="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          type="tel"
          placeholder="phone +86 121 1234 1234"
        />
        <input
          style="width: 6rem"
          class="w-11 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          type="text"
          v-model="salesAgent"
          placeholder="you name"
        />
        <button class="btn btn-primary" @click="setSalesAgent(true)">设置</button>
        <button
          v-if="!advertisementStatus"
          @click="setAdvertisement"
          class="crx-tab-button btn-primary px-2.5 rounded-md border border-white/10 transition-all duration-150 hover:bg-white/20"
        >
          投流接待
        </button>
        <button
          v-else
          @click="setAdvertisement"
          class="crx-tab-button h-[26px] px-2.5 rounded-md border border-white/10 bg-blue-500/50 text-xs transition-all duration-150 hover:bg-white/20"
        >
          停止投流
        </button>
      </div>

      <div class="flex gap-2 flex-row items-center justify-center">
        <div>
          <!--          在线状态-->
          <button
            v-if="onlineStatus === 'online'"
            class="crx-tab-button h-[26px] px-2.5 rounded-md border border-white/10 bg-white/10 text-xs transition-all duration-150 hover:bg-white/20"
            style="background-color: green"
            @click="switchOnline('online')"
          >
            Online
          </button>
          <button
            v-else
            class="crx-tab-button h-[26px] px-2.5 rounded-md border border-white/10 bg-white/10 text-xs transition-all duration-150 hover:bg-white/20"
            style="background-color: red"
            @click="switchOnline('offline')"
          >
            Offline
          </button>
        </div>

        <button
          v-if="botReplyStatus === 'close'"
          @click="switchRobotReply"
          class="crx-tab-button h-[26px] px-2.5 rounded-md border border-white/10 bg-white/10 text-xs transition-all duration-150 hover:bg-white/20"
          style="background-color: #3b82f6"
        >
          Open🤖
        </button>
        <button
          v-else
          @click="switchRobotReply"
          class="crx-tab-button h-[26px] px-2.5 rounded-md border border-white/10 bg-white/10 text-xs transition-all duration-150 hover:bg-white/20"
          style="background-color: darkred"
        >
          Close 🤖
        </button>

        <button
          v-for="(tab, idx) in tabs"
          :key="tab.key"
          class="crx-tab-button h-[26px] px-2.5 rounded-md border border-white/10 bg-white/10 text-xs transition-all duration-150 hover:bg-white/20"
          :class="{ 'bg-emerald-500 border-emerald-500': idx === activeIndex }"
          @click="selectTab(tab.key, idx)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>
    <!-- <div
      v-if="sidebarOpened"
      class="fixed inset-0 transition-opacity duration-300"
      @click="closeSidebar"
    ></div> -->

    <!-- 管理系统风格侧边栏 -->
    <aside
      id="crx-injected-right-sidebar"
      :class="[
        { open: sidebarOpened },
        'fixed top-10 right-0    flex bg-[#111b21] text-[#e9edef] z-[2147483647] shadow-xl transform transition-transform duration-300 ease-in-out',
        sidebarOpened ? 'translate-x-0' : 'translate-x-full',
      ]"
      style="width: 35rem; height: 100%"
    >
      <!-- 侧边栏导航 -->
      <div class="bg-[#0f1419] border-r border-white/10 flex flex-col" style="width: 150px">
        <div class="p-4 border-b border-white/10">
          <h2 class="text-lg font-semibold text-white">功能管理</h2>
          <p class="text-xs text-gray-400 mt-1">WhatsApp 助手工具</p>
        </div>

        <nav class="flex-1 p-2 flex-nowrap">
          <div class="space-y-1">
            <button
              v-for="feature in features"
              :key="feature.key"
              class="w-full text-left px-3 py-2 rounded-lg text-sm transition-colors"
              :class="[
                activeFeature === feature.key
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-gray-300 hover:bg-white/5 hover:text-white',
              ]"
              @click="selectFeature(feature.key)"
            >
              <span class="text-lg">{{ feature.icon }}</span>
              <span>{{ feature.name }}</span>
            </button>
          </div>
        </nav>
      </div>

      <!-- 主内容区域 -->
      <div class="flex-1 flex flex-col overflow-x-auto">
        <!-- 头部 -->
        <div class="h-14 flex items-center justify-between px-4 border-b border-white/10">
          <div>
            <h3 class="text-lg font-semibold text-white">{{ getCurrentFeature()?.name }}</h3>
            <p class="text-xs text-gray-400">{{ getCurrentFeature()?.description }}</p>
          </div>
          <button
            class="p-2 rounded-lg hover:bg-white/10 transition-colors"
            style="color: red"
            @click="closeSidebar"
          >
            <svg class="w-5 h-5" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
        </div>

        <!-- 内容区域 -->
        <div class="flex-1 p-4 overflow-y-auto">
          <component :is="currentView" />
        </div>
      </div>
    </aside>
  </div>
</template>

<script lang="ts" setup name="TopTabs">
import { computed, onMounted, onUnmounted, ref, watchEffect } from 'vue'
import MessageBroadcastView from './views/MessageBroadcastView.vue'
import TranslationView from './views/TranslationView.vue'
import QuickReplyView from './views/QuickReplyView.vue'
import ProfileView from './views/ProfileView.vue'
import FeedbackView from './views/FeedbackView.vue'
import FilterCustomers from './views/FilterCustomers.vue'
import { getAdvertisement, putWaAdvertisement, switchAIReply, switchOnlineStatus } from './api/wa'
import { wbs } from './utils/WhatsBotStatus'
import Toastify from 'toastify-js'
import RoBotLog from './views/RoBotLog.vue'
import { ws } from './utils/ws'
import ContactsView from './views/ContactsView.vue'

const emit = defineEmits<{
  (e: 'select', key: TabKey): void
}>()

const tabs: Array<{ key: TabKey; label: string }> = [
  // { key: 'overview', label: '总览' },
  // { key: 'contacts', label: '联系人' },
  // { key: 'automation', label: '自动化' },
  { key: 'settings', label: '设置' },
]
const advertisementStatus = ref(false)
const authorization = ref(wbs.authorization)
const salesAgent = ref(wbs.salesAgent)

// 功能列表
const features = [
  {
    key: 'profile',
    name: '我的档案',
    icon: '🐪',
    description: '登录信息',
    component: ProfileView,
  },
  // {
  //   key: 'auto-reply',
  //   name: '自动回复',
  //   icon: '🤖',
  //   description: '设置自动回复规则',
  //   component: AutoReplyView
  // },
  {
    key: 'contacts',
    name: '联系人',
    icon: '👨‍👩‍👧‍👦',
    description: '联系人',
    component: ContactsView,
  },
  {
    key: 'translation',
    name: '翻译支持',
    icon: '🌐',
    description: '多语言翻译功能',
    component: TranslationView,
  },
  {
    key: 'message-broadcast',
    name: '消息群发',
    icon: '📢',
    description: '批量发送消息给多个联系人',
    component: MessageBroadcastView,
  },
  // {
  //   key: 'export-contacts',
  //   name: '导出联系人',
  //   icon: '📤',
  //   description: '导出联系人列表到文件',
  //   component: ExportContactsView
  // },
  // {
  //   key: 'number-verification',
  //   name: '号码验证',
  //   icon: '✅',
  //   description: '验证手机号码的有效性',
  //   component: NumberVerificationView
  // },

  {
    key: 'quick-reply',
    name: '快速回复',
    icon: '⚡',
    description: '快速回复',
    component: QuickReplyView,
  },
  // {
  //   key: 'question-answer',
  //   name: '问答配置（开发中）',
  //   icon: '💾',
  //   description: '问答配置',
  //   component: QuestionAnswerView,
  // },
  // {
  //   key: 'message-backup',
  //   name: '消息备份',
  //   icon: '💾',
  //   description: '备份和恢复消息记录',
  //   component: MessageBackupView
  // },
  {
    key: 'feedback',
    name: '问题反馈',
    icon: '💡',
    description: '问题反馈',
    component: FeedbackView,
  },
  {
    key: 'filterCustomers',
    name: '过滤客户',
    icon: '📊',
    description: '过滤客户',
    component: FilterCustomers,
  },
  {
    key: 'robot-log',
    name: '执行日志',
    icon: '🕵️‍♂️',
    description: '执行日志',
    component: RoBotLog,
  },
  // {
  //   key: 'language-analysis',
  //   name: '用语分析（开发中）',
  //   icon: '📊',
  //   description: '分析聊天用语和情感',
  //   component: LanguageAnalysisView,
  // },
  // {
  //   key: 'customer-tags',
  //   name: '客户标签',
  //   icon: '🏷️',
  //   description: '管理客户标签和分类',
  //   component: CustomerTagsView
  // }
]

const activeIndex = ref(0)
const sidebarOpened = ref(false)
const activeTab = ref<TabKey>('overview')
const activeFeature = ref('message-broadcast')
const botReplyStatus = ref(wbs.botReply ?? 'open')
const onlineStatus = ref('online')
// 根据 activeFeature 计算当前组件
const currentView = computed(() => {
  const feature = features.find((f) => f.key === activeFeature.value)
  return feature?.component || MessageBroadcastView
})

function selectTab(key: TabKey, idx: number) {
  activeIndex.value = idx
  activeTab.value = key
  openSidebar()
  emit('select', key)
}

async function switchOnline(status: string) {
  const data = await switchOnlineStatus({ status: status })
  if (data.message === 'online') {
    onlineStatus.value = 'offline'
    wbs.salesStatus = 'offline'
  } else if (data.message === 'offline') {
    onlineStatus.value = 'online'
    wbs.salesStatus = 'online'
  }
}

async function switchRobotReply() {
  if (!wbs.isLogin) {
    alert('请先登录 WhatsApp,打开->设置->个人档案->扫描登录')
    return
  }
  const data = await switchAIReply()
  botReplyStatus.value = data.message
  wbs.botReply = data.message
}

function selectFeature(featureKey: string) {
  activeFeature.value = featureKey
}

function getCurrentFeature() {
  return features.find((f) => f.key === activeFeature.value)
}

function openSidebar() {
  sidebarOpened.value = true
  setAppRightPadding('35rem')
}

function closeSidebar() {
  sidebarOpened.value = false
  setAppRightPadding('0')
}

function setAppRightPadding(value: string) {
  const app = document.getElementById('app')
  if (app) {
    app.style.paddingRight = value
  }
}

// 键盘事件处理
function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && sidebarOpened.value) {
    closeSidebar()
  }
}

const setSalesAgent = async (isHit: boolean = false) => {
  wbs.authorization = authorization.value
  wbs.salesAgent = salesAgent.value
  const resp = await putWaAdvertisement({
    authorization: authorization.value,
    salesAgent: salesAgent.value,
  })
  if (resp.status === 'error') {
    Toastify({
      text: `设置失败:请先填写你的手机号和称呼\n${resp.message}`,
      duration: 3000,
      newWindow: true,
      close: true,
      gravity: 'top',
      stopOnFocus: true,
      style: { background: 'rgb(255, 0, 0)' },
      onClick: function () {},
    }).showToast()
    return
  } else {
    if (isHit) {
      // 需要提示
      Toastify({
        text: `设置成功`,
        duration: 3000,
        newWindow: true,
        close: true,
        gravity: 'top',
        position: 'center',
        stopOnFocus: true,
        style: { background: 'rgb(0, 128, 0)' },
        onClick: function () {},
      }).showToast()
    }
  }
}

const setAdvertisement = async () => {
  wbs.authorization = authorization.value
  wbs.salesAgent = salesAgent.value
  await getAdvertisement().then((res) => {
    advertisementStatus.value = res.data.advertisement
  })
}

const getStatusReply = (response: any) => {
  try {
    const data = JSON.parse(response.value)
    botReplyStatus.value = data.data
    wbs.botReply = data.data
    setSalesAgent(false)
  } catch (e) {
    console.log(e)
    botReplyStatus.value = 'close'
  }
}

watchEffect(() => {
  wbs.authorization = authorization.value
  wbs.salesAgent = salesAgent.value
  wbs.botReply = botReplyStatus.value
})
let intervalId: ReturnType<typeof setInterval> | undefined
// 生命周期钩子
onMounted(async () => {
  document.addEventListener('keydown', handleKeydown)
  switchOnline(wbs.salesStatus) // 获取当前状态
  ws.on('switch_ai_reply', getStatusReply)
  // 首次立即拉取
  // await getStatusReply()
  ws.send('ai_reply', {})
  // 每隔13s轮询
  intervalId = setInterval(async () => {
    ws.send('ai_reply', {})
  }, 30000)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  if (intervalId) {
    clearInterval(intervalId)
    intervalId = undefined
  }
  wbs.setStore()

  ws.off('ai_reply', getStatusReply)
})

// 暴露方法给父组件使用
defineExpose({ openSidebar, closeSidebar })

export type TabKey = 'overview' | 'contacts' | 'automation' | 'settings'
</script>

<style scoped></style>
