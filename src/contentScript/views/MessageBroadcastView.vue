<template>
  <div class="space-y-6 overflow-y-scroll max-h-128">
    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">消息群发设置</h3>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">手机号</label>
          <textarea
            v-model="phoneNumbers"
            class="w-full h-24 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="1-n个手机号或者称呼，每行一个
示例:
+86 123 1234 12345
Facebook
+86 423 1234 12345
Wati Hong Kong
"

          ></textarea>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">消息内容</label>
          <textarea
            v-model="messageContent"
            class="w-full h-24 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="输入要群发的消息内容..."
          ></textarea>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">发送间隔（秒）</label>
          <input
            v-model="sendInterval"
            type="number"
            min="1"
            max="60"
            class="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="1"
          />
        </div>

        <div class="flex items-center space-x-4">
          <button
            @click="startBroadcast"
            :disabled="!messageContent.trim()"
            class="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            开始群发
          </button>
          <button
            @click="stopBroadcast"
            class="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            停止群发
          </button>
        </div>
      </div>
    </div>

    <div class="bg-white/5 rounded-lg p-6">
      <h4 class="text-md font-semibold text-white mb-4">群发状态</h4>
      <div class="space-y-2">
        <div class="flex justify-between text-sm">
          <span class="text-gray-400">已发送:</span>
          <span class="text-white">{{ sentCount }}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-gray-400">成功:</span>
          <span class="text-green-400">{{ successCount }}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-gray-400">失败:</span>
          <span class="text-red-400">{{ failedCount }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { massSendingApi } from '../api/wa'

const phoneNumbers = ref('')
const messageContent = ref('')
const sendInterval = ref(2)
const sentCount = ref(0)
const successCount = ref(0)
const failedCount = ref(0)

async function startBroadcast() {
  console.log('开始群发消息:', messageContent.value)
  if (
    !(
      phoneNumbers.value.length &&
      phoneNumbers.value.length > 5 &&
      messageContent.value.length &&
      messageContent.value.length > 1
    )
  ) {
    alert('请输入正确的手机号码和消息内容')
    return
  }
  const phoneList = phoneNumbers.value.split('\n')
  const response = await massSendingApi({
    phoneNumbers: phoneList,
    intervals: sendInterval.value,
    body: messageContent.value,
  })

  const reader = response.body?.getReader()
  const decoder = new TextDecoder()
  try {

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const chunk = decoder.decode(value)
      const lines = chunk.split('\n')

      lines.forEach((line) => {
        if (line.length > 6) {
          const data = JSON.parse(line)
          if (data.data.phoneNumber) {
            phoneNumbers.value.replace(data.data.phoneNumber, '')
            sentCount.value += 1
            successCount.value += 1
          } else {
            failedCount.value += 1
          }
        }
      })
    }
  } catch (error) {
    console.error(error)
  }
}

function stopBroadcast() {
  console.log('停止群发')
  // 这里实现停止群发逻辑
}
</script>

<style scoped></style>
