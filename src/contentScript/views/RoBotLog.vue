<template>
  <div class="space-y-6 overflow-y-scroll max-h-128">
    <div class="flex flex-col" style="height: calc(100vh - 10rem)">
      <!-- 标题 -->
      <div class="bg-gray-900 border-b border-gray-200 px-4 py-3 rounded-lg">
        <p class="text-sm text-gray-500 mt-1">共 {{ chatMessageList.length }} 条消息</p>
      </div>

      <!-- 消息列表容器 -->
      <div class="flex-1 overflow-y-auto p-4">
        <!-- 空状态 -->
        <div
          v-if="chatMessageList.length === 0"
          class="flex flex-col items-center justify-center h-full text-gray-400"
        >
          <p class="text-lg">暂无消息</p>
          <p class="text-sm mt-1">等待新消息到来...</p>
        </div>

        <!-- 消息列表（反向显示，最新的在最上面） -->
        <div v-else class="space-y-3">
          <div
            v-for="(message, index) in reversedMessages"
            :key="`chat-${message.timestamp || index}`"
            class="bg-gray-50 rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200"
          >
            <div v-if="index === 0">
              <div class="text-2xl">正在处理</div>
              <!-- 消息头部 -->
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center space-x-2">
                  <div class="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span class="text-sm font-medium text-gray-700">
                    nickname: {{ message.data?.name || '未知用户' }}
                  </span>
                  <span class="text-sm font-medium text-gray-700">
                    phone: {{ message.data.value.userId || '未知ID' }}
                  </span>
                </div>
                <span class="text-sm font-medium text-gray-700">
                  发送时间：{{ formatTimestamp(message.timestamp) }}
                </span>
              </div>

              <!-- 消息内容 -->
              <div class="text-gray-800 mb-2 flex items-center justify-center">
                <div>{{ message.data?.value?.body || '无内容' }}</div>
              </div>
              <!-- 消息元信息 -->
              <div
                class="flex items-center justify-between text-xs text-gray-500 border-t border-gray-100 pt-2"
              >
                <span>status: {{ getStatusText(message.status) }}</span>
                <span>type: {{ message.data?.type || '未知' }}</span>
              </div>
            </div>
            <div v-else>
              <div class="text-2xl">已处理</div>
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center space-x-2">
                  <div class="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span class="text-sm font-medium text-gray-700">
                    nickname: {{ message.data?.name || '未知用户' }}
                  </span>
                  <span class="text-sm font-medium text-gray-700">
                    phone: {{ message.data.value.userId || '未知ID' }}
                  </span>
                </div>
                <span class="text-sm font-medium text-gray-700">
                  发送时间：{{ formatTimestamp(message.timestamp) }}
                </span>
              </div>
              <div class="text-gray-800 mb-2 flex items-center justify-center">
                <div>{{ message.data?.value?.body || '无内容' }}</div>
              </div>
              <div
                class="flex items-center justify-between text-xs text-gray-500 border-t border-gray-100 pt-2"
              >
                <span>status: {{ getStatusText(message.status) }}</span>
                <span>type: {{ message.data?.type || '未知' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部统计 -->
      <div class="bg-white border-t bg-gray-900 px-4 py-2">
        <div class="flex justify-between items-center text-sm text-white">
          <span>最新消息: {{ latestMessageTime }}</span>
          <button
            @click="clearMessages"
            class="px-3 py-1 text-xs bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
          >
            清空列表
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { ws } from '../utils/ws'

// 消息类型定义
interface ChatMessage {
  status: number
  message: string
  data: {
    type: string
    value: {
      body: string
      userId: string
    }
    name: string
  }
  timestamp?: number
}

// 响应式消息列表
const chatMessageList = reactive<ChatMessage[]>([])

// 计算属性：反转的消息列表（最新的在最上面）
const reversedMessages = computed(() => {
  return [...chatMessageList].reverse()
})

// 计算属性：最新消息时间
const latestMessageTime = computed(() => {
  if (chatMessageList.length === 0) return '无'
  const latest = chatMessageList[chatMessageList.length - 1]
  return formatTimestamp(latest.timestamp)
})

// 新消息监听器
const newChatListener = async (resp: any) => {
  try {
    const data: ChatMessage = JSON.parse(resp.value)

    // 添加时间戳
    const messageWithTimestamp = {
      ...data,
      timestamp: Date.now(),
    }

    // 每50条消息，清空列表
    if (chatMessageList.length % 50 === 0) {
      chatMessageList.splice(0, chatMessageList.length)
    }
    // 添加到列表（新的在数组末尾，但显示时会反转）
    chatMessageList.push(messageWithTimestamp)

    console.log('✅ 消息已添加到列表，当前总数:', chatMessageList.length)
  } catch (error) {
    console.error('❌ 解析消息失败:', error)
    console.log('原始数据:', resp)
  }
}

// 格式化时间戳
const formatTimestamp = (timestamp?: number) => {
  if (!timestamp) return '未知时间'
  return new Date(timestamp).toLocaleTimeString('zh-CN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

// 获取状态文本
const getStatusText = (status: number) => {
  const statusMap: { [key: number]: string } = {
    200: '成功',
    400: '请求错误',
    500: '服务器错误',
  }
  return statusMap[status] || `未知状态: ${status}`
}

// 清空消息列表
const clearMessages = () => {
  chatMessageList.length = 0
  console.log('🗑️ 消息列表已清空')
}

// 组件生命周期
onMounted(async () => {
  // 假设 ws 已经在外部初始化
  if (ws) {
    ws.on('chat', newChatListener)
  }
})

onUnmounted(() => {
  if (ws) {
    ws.off('chat', newChatListener)
  }
})
</script>

<style scoped>
/* 自定义滚动条 */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
