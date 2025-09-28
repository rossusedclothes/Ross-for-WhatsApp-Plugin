<template>
  <div class="space-y-6">
    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">常用语管理</h3>
      
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">添加常用语</label>
          <div class="flex space-x-2">
            <input
              v-model="newQuickReply"
              type="text"
              class="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="输入常用语内容..."
            />
            <button
              @click="addQuickReply"
              :disabled="!newQuickReply.trim()"
              class="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              添加
            </button>
          </div>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">常用语列表</label>
          <div class="space-y-2 max-h-48 overflow-y-auto">
            <div
              v-for="(reply, index) in quickReplies"
              :key="index"
              class="flex items-center justify-between p-3 bg-white/5 rounded-lg"
            >
              <span class="text-sm text-white flex-1">{{ reply }}</span>
              <div class="flex space-x-2">
                <button
                  @click="useQuickReply(reply)"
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
    
    <div class="bg-white/5 rounded-lg p-6">
      <h4 class="text-md font-semibold text-white mb-4">快速回复设置</h4>
      <div class="space-y-3">
        <label class="flex items-center space-x-2">
          <input type="checkbox" v-model="enableQuickReply" class="rounded">
          <span class="text-sm text-gray-300">启用快速回复</span>
        </label>
        <label class="flex items-center space-x-2">
          <input type="checkbox" v-model="showInChat" class="rounded">
          <span class="text-sm text-gray-300">在聊天中显示快捷按钮</span>
        </label>
        <label class="flex items-center space-x-2">
          <input type="checkbox" v-model="autoComplete" class="rounded">
          <span class="text-sm text-gray-300">自动补全功能</span>
        </label>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const newQuickReply = ref('')
const quickReplies = ref([
  '您好，有什么可以帮助您的吗？',
  '谢谢您的咨询！',
  '请稍等，我马上为您处理。',
  '祝您生活愉快！'
])
const enableQuickReply = ref(true)
const showInChat = ref(true)
const autoComplete = ref(false)

function addQuickReply() {
  if (newQuickReply.value.trim()) {
    quickReplies.value.push(newQuickReply.value.trim())
    newQuickReply.value = ''
  }
}

function removeQuickReply(index: number) {
  quickReplies.value.splice(index, 1)
}

function useQuickReply(reply: string) {
  console.log('使用快速回复:', reply)
  // 这里实现使用快速回复的逻辑
}
</script>

<style scoped></style>
