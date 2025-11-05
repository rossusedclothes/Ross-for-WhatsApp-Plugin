<template>
  <div class="space-y-6 overflow-y-scroll max-h-128">
    <div class="bg-white/5 rounded-lg p-6">
      <label class="text-sm font-medium text-gray-300 mb-2">标签</label>
      <div class="space-x-4 text-white p-2">
        <div class="flex items-center text-white">
          <select
            v-model="currentLabel"
            class="bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            @change="changeLabel"
          >
            <option value="">请选择标签</option>
            <option class="text-white" v-for="(item, index) in labelsList" :key="item.label">
              {{ item.label }}
            </option>
          </select>
        </div>
      </div>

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
          <div class="flex flex-row items-center justify-center">
            <input
              type="file"
              ref="fileInput"
              class="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="选择文件..."
              @change="handleFileChange"
            />
            <span v-if="selectedFile" class="text-gray-400 cursor-pointer" @click="clearFile"
              >⛔️</span
            >
          </div>

          <!-- 文件信息显示 -->
          <div v-if="selectedFile" class="mt-2 text-sm">
            <p class="text-green-400">已选择文件: {{ selectedFile.name }}</p>
            <p class="text-gray-400">大小: {{ formatFileSize(selectedFile.size) }}</p>
          </div>

          <!-- 错误提示 -->
          <div v-if="errorMessage" class="mt-2 text-sm text-red-400">
            {{ errorMessage }}
          </div>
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
import { computed, onMounted, reactive, ref } from 'vue'
import { getLabelsAndChatsApi, massSendingApiUpload } from '../api/wa'

const phoneNumbers = ref('')
const messageContent = ref('')
const sendInterval = ref(2)
const sentCount = ref(0)
const successCount = ref(0)
const failedCount = ref(0)
// upload
const selectedFile = ref(null)
const errorMessage = ref('')
const fileInput = ref(null)

const labelsList = reactive(Array<any>())
const currentLabel = ref('')

const changeLabel = () => {
  if (labelsList && labelsList.length > 0) {
    phoneNumbers.value = labelsList
      .filter((item) => item?.label === currentLabel?.value && item?.chatlist)
      .flatMap((item) =>
        item.chatlist.map((chat) => chat.replace('@c.us', '').replace('@g.us', '')),
      )
      .filter((chat, index, array) => array.indexOf(chat) === index) // 去重
      .join('\n')
  }
}

// file size limit 50MB (unit: byte)
const MAX_FILE_SIZE = 50 * 1024 * 1024

// 处理文件选择
const handleFileChange = (event: any) => {
  // 重置错误信息
  errorMessage.value = ''
  selectedFile.value = null

  const file = event.target.files[0]

  if (!file) {
    return
  }

  // 检查文件大小
  if (file.size > MAX_FILE_SIZE) {
    errorMessage.value = `文件大小不能超过 50MB，当前文件大小为 ${formatFileSize(file.size)}`
    // 清空输入框
    event.target.value = ''
    return
  }

  // 文件验证通过
  selectedFile.value = file
  console.log('选择的文件:', file)

  // 这里可以触发上传或其他操作
  // uploadFile(file)
}

// 格式化文件大小显示
const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 判断是否有文件选择的函数（供外部调用）
const hasFile = () => {
  return !!selectedFile.value
}

// 获取选中文件的函数
const getSelectedFile = () => {
  return selectedFile.value
}

// 清空文件选择的函数
const clearFile = () => {
  selectedFile.value = null
  errorMessage.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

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
  // 创建FormData对象
  const formDataToSend = new FormData()
  // 添加文本字段
  formDataToSend.append('body', messageContent.value)
  formDataToSend.append('intervals', sendInterval.value.toString())
  const phoneList = phoneNumbers.value
    .split(/[\n,]/)
    .map((phone) => phone.trim())
    .filter((phone) => phone.length > 0)
  formDataToSend.append('phoneNumbers', JSON.stringify(phoneList))
  // 添加文件（如果存在）
  if (selectedFile.value) {
    formDataToSend.append('file', selectedFile.value)
  }
  const response = await massSendingApiUpload(formDataToSend)

  const reader: any = response.body?.getReader()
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

const getLabels = async () => {
  const response = await getLabelsAndChatsApi()
  if (response.status === 'ok') {
    labelsList.push(...response.data)
  }
}

onMounted(async () => {
  await getLabels()
})
</script>

<style scoped></style>
