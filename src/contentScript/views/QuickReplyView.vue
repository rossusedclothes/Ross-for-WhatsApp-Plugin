<template xmlns="http://www.w3.org/1999/html">
  <div class="space-y-6 overflow-y-scroll max-h-128">
    <div class="bg-white/5 rounded-lg p-6">
      <div class="text-white">
        <div class="mb-4">
          <span class="flex flex-row justify-center items-center">
            <label class="text-2xl">{{ realTimePhone }}</label>
          </span>

        </div>
      </div>
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">添加常用语</label>
          <div class="flex space-x-2">
            <select
              v-model="categoryActive"
              class="bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option v-for="category in categories" :key="category.value" :value="category.value">
                {{ category.label }}
              </option>
            </select>
            <input
              v-model="newQuickReply"
              type="text"
              class="w-32 flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="输入常用语内容..."
            />
            <button
              @click="add"
              :disabled="!newQuickReply.trim()"
              class="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              添加
            </button>
          </div>
        </div>

        <div>
          <div class="flex flex-row items-center justify-between">
            <label class="block text-sm font-medium text-gray-300 mb-2">常用语列表</label>
            <div class="flex flex-row gap-2 items-center justify-center mb-2">
              <input
                type="checkbox"
                v-model="sendTranslation"
                @click="toggleTranslation"
                class="text-emerald-500 bg-gray-100 rounded border-gray-300 focus:ring-emerald-500 focus:ring-2"
              />
              <label @click="toggleTranslation" class="text-sm font-medium text-gray-300"
                >发送翻译</label
              >
            </div>
          </div>
          <div class="flex-row flex items-center gap-2">
            <button
              class="w-13 h-10 bg-white/10 bg-blue-500 rounded-lg"
              style="text-align: center; white-space: nowrap"
              :class="{ 'bg-emerald-400': categoryActive === category.value }"
              v-for="category in categories"
              @click="categoryActive = category.value"
            >
              {{ category.label }}
            </button>
          </div>
          <div
            class="w-full overflow-x-scroll h-32 flex flex-row items-center justify-start gap-2 text-gray-300 text-sm font-medium"
          >
            <!--            字体不换行-->
            <div class="space-y-2 max-h-48 overflow-y-auto">
              <div class="space-y-2 max-h-96 overflow-y-scroll">
                <div v-for="(reply, index) in quickReplies" :key="index">
                  <div
                    v-if="reply.category === categoryActive"
                    class="flex flex-row items-start justify-between p-3 bg-white/5 rounded-lg"
                  >
                    <span class="text-sm text-white flex-1 w-full"
                      >{{ reply.text.substring(0, 30) }}
                    </span>
                    <div class="flex space-x-2">
                      <button
                        @click="useQuickReply(reply.text)"
                        :disabled="loading"
                        class="px-2 py-1 bg-emerald-500 text-white text-xs rounded hover:bg-emerald-600 transition-colors"
                      >
                        使用
                      </button>
                      <button
                        @click="removeQuickReply(index)"
                        class="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition-colors"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white/5 rounded-lg p-6">
          <!--          <h4 class="text-md font-semibold text-white mb-4">快速回复设置</h4>-->
          <div class="space-y-3">
            <label class="flex items-center space-x-2"> </label>
            <label class="flex items-center space-x-2">
              <!--              <input type="checkbox" v-model="showInChat" class="rounded" />-->
              <!--              <span class="text-sm text-gray-300">在聊天中显示快捷按钮</span>-->
            </label>
            <!--        <label class="flex items-center space-x-2">-->
            <!--          <input type="checkbox" v-model="autoComplete" class="rounded" />-->
            <!--          <span class="text-sm text-gray-300">自动补全功能</span>-->
            <!--        </label>-->
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, onUnmounted, ref, watchEffect } from 'vue'
import { useQuickReplies } from '../hooks/useQuickReplies'
import { deepseekV3Translate } from '../utils/translate'
import { wbs } from '../utils/WhatsBotStatus'

const newQuickReply = ref('')

const {
  quickReplies,
  addQuickReply,
  useReply,
  sortedByUsage,
  repliesByCategory,
  categories,
  addCategory,
  deleteCategory,
} = useQuickReplies()

const enableQuickReply = ref(true)
const showInChat = ref(true)
const autoComplete = ref(false)
const sendTranslation = ref(wbs.sendTranslation || false)

const loading = ref(false)

function toggleTranslation() {
  sendTranslation.value = !sendTranslation.value
  wbs.sendTranslation = sendTranslation.value
}

const categoryActive = ref('common')

function add() {
  if (newQuickReply.value.trim()) {
    addQuickReply(newQuickReply.value.trim(), categoryActive.value)
    newQuickReply.value = ''
  }
}
function removeQuickReply(index: number) {
  quickReplies.value.splice(index, 1)
}

async function loadStorage() {
  const data = await chrome.storage.local.get(['quickReplies'])
  if (data.quickReplies) {
    quickReplies.value = Object.values(data.quickReplies)
  }
}

async function useQuickReply(reply: string) {
  loading.value = true
  try {
    let elementBefore = document.querySelector(
      'div[aria-activedescendant][aria-placeholder="输入消息"]>p[dir=auto].selectable-text.copyable-text.x15bjb6t.x1n2onr6',
    ) as HTMLElement
    let elementAfter = document.querySelector(
      'div[aria-activedescendant][aria-placeholder="输入消息"]>p[dir=ltr].selectable-text.copyable-text.x15bjb6t.x1n2onr6',
    ) as HTMLElement
    await simulateTyping(elementAfter ?? elementBefore, reply)
  } finally {
    loading.value = false
  }
}

async function simulateTyping(element: HTMLElement, text: string) {
  if (!element) {
    console.error('Element not found')
    return
  }
  await clearWithKeyboard(element)
  if (sendTranslation.value === true) {
    text = await deepseekV3Translate(text, 'zh-CN|en')
  }
  element.focus()
  const inputEvent = new InputEvent('input', {
    data: text,
    bubbles: true,
    cancelable: true,
    composed: true,
    inputType: 'insertText',
  })
  element.textContent = text // 直接设置内容
  element.dispatchEvent(inputEvent)
  // 根据长度计算等待时间
  await new Promise((r) => setTimeout(r, 100))
  const sendBtn = document.querySelector(
    'div[aria-label="发送"][aria-expanded="false"][role="button"]',
  ) as HTMLElement
  console.log('sendBtn', sendBtn)
  if (sendBtn) {
    sendBtn.click()
    await new Promise((r) => setTimeout(r, 100))
    await clearWithKeyboard(element)
  }
}

async function clearWithKeyboard(element: HTMLElement) {
  element.textContent = ''
  element.dispatchEvent(
    new InputEvent('input', { bubbles: true, composed: true, inputType: 'deleteContentBackward' }),
  )
}

let timeoutId: any = null
let intervalId: any = null
const realTimePhone = ref<any>('')

// 轮询检查 currentPhone 的变化
const startWatchingPhone = () => {
  let lastPhone = wbs.currentPhone

  intervalId = setInterval(() => {
    if (wbs.currentPhone !== lastPhone) {
      lastPhone = wbs.currentPhone

      // 防抖更新
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => {
        realTimePhone.value = wbs.currentPhone
      }, 500)
    }
  }, 100) // 每100ms检查一次
}

onMounted(async () => {
  await loadStorage()
  realTimePhone.value = wbs.currentPhone // 初始值
  startWatchingPhone()
})

onUnmounted(() => {
  chrome.storage.local.set({
    quickReplies: quickReplies.value,
  })
  clearTimeout(timeoutId)
  clearInterval(intervalId)
})

onBeforeUnmount(() => {
  wbs.setStore()
})
</script>

<style scoped></style>
