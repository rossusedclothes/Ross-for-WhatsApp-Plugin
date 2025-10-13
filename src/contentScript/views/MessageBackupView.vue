<template>
  <div class="space-y-6 overflow-y-scroll max-h-128">
    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">消息备份</h3>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">备份范围</label>
          <div class="space-y-2">
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="backupAll" class="rounded" />
              <span class="text-sm text-gray-300">备份所有聊天记录</span>
            </label>
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="backupImages" class="rounded" />
              <span class="text-sm text-gray-300">包含图片和文件</span>
            </label>
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="backupVideos" class="rounded" />
              <span class="text-sm text-gray-300">包含视频</span>
            </label>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">时间范围</label>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs text-gray-400 mb-1">开始日期</label>
              <input
                v-model="startDate"
                type="date"
                class="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label class="block text-xs text-gray-400 mb-1">结束日期</label>
              <input
                v-model="endDate"
                type="date"
                class="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        <button
          @click="startBackup"
          class="w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
        >
          开始备份
        </button>
      </div>
    </div>

    <div class="bg-white/5 rounded-lg p-6">
      <h4 class="text-md font-semibold text-white mb-4">备份历史</h4>
      <div class="space-y-2">
        <div class="flex justify-between items-center p-3 bg-white/5 rounded-lg">
          <div>
            <div class="text-sm text-white">备份_2024-01-15</div>
            <div class="text-xs text-gray-400">2024-01-15 14:30</div>
          </div>
          <div class="flex space-x-2">
            <button
              class="px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 transition-colors"
            >
              下载
            </button>
            <button
              class="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition-colors"
            >
              删除
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const backupAll = ref(true)
const backupImages = ref(true)
const backupVideos = ref(false)
const startDate = ref('')
const endDate = ref('')

function startBackup() {
  console.log('开始备份:', {
    backupAll: backupAll.value,
    backupImages: backupImages.value,
    backupVideos: backupVideos.value,
    startDate: startDate.value,
    endDate: endDate.value,
  })
  // 这里实现备份逻辑
}
</script>

<style scoped></style>
