<template>
  <div class="space-y-6 overflow-y-scroll max-h-128">
    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">导出联系人</h3>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">导出格式</label>
          <select
            v-model="exportFormat"
            class="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="csv">CSV 文件</option>
            <option value="excel">Excel 文件</option>
            <option value="json">JSON 文件</option>
          </select>
        </div>
        <div></div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">包含字段</label>
          <div class="space-y-2">
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="includeName" class="rounded" />
              <span class="text-sm text-gray-300">姓名</span>
            </label>
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="includePhone" class="rounded" />
              <span class="text-sm text-gray-300">电话号码</span>
            </label>
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="includeStatus" class="rounded" />
              <span class="text-sm text-gray-300">状态消息</span>
            </label>
          </div>
        </div>

        <button
          @click="exportContacts"
          class="w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
        >
          导出联系人
        </button>
      </div>
    </div>

    <div class="bg-white/5 rounded-lg p-6">
      <h4 class="text-md font-semibold text-white mb-4">导出历史</h4>
      <div class="space-y-2">
        <div class="text-sm text-gray-400">暂无导出记录</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const exportFormat = ref('csv')
const includeName = ref(true)
const includePhone = ref(true)
const includeStatus = ref(false)

function exportContacts() {
  console.log('导出联系人:', {
    format: exportFormat.value,
    includeName: includeName.value,
    includePhone: includePhone.value,
    includeStatus: includeStatus.value,
  })
  // 这里实现导出逻辑
}
</script>

<style scoped></style>
