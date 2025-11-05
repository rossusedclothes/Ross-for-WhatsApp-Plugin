<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { getContactsExportApi, getLabelsAndChatsApi, downloadFile } from '../api/wa'
import Toastify from 'toastify-js'

// 标签与当前选择
const labels = ref<any[]>([])
const currentLabel = ref('All')

// 表格数据
const previewTableData = ref<any[]>([])

// 获取标签
const fetchLabelsAndChats = async () => {
  const { status, data } = await getLabelsAndChatsApi()
  if (status === 'ok' && Array.isArray(data)) {
    labels.value = data
  }
}

// 标签名称列表
const labelsList = computed(() => labels.value.map((i) => i.label))

// 预览数据
const preview = async () => {
  console.log(currentLabel.value)
  previewTableData.value = [] // 清空旧数据
  const { status, data } = await getContactsExportApi({ isDownload: false })
  if (status !== 'ok' || !Array.isArray(data)) return
  const filtered =
    !currentLabel.value || currentLabel.value === 'All'
      ? data
      : data.filter((i) => {
          if (i.labels && i.labels.length) {
            return i.labels.includes(currentLabel.value)
          }
        })
  previewTableData.value = filtered.slice(0, 90)
}
const export_excel = async () => {
  try {
    await downloadFile(
      '/contacts/export',
      {
        isDownload: true,
        export_labels: currentLabel.value,
      },
      `contacts_${currentLabel.value || 'All'}.xlsx`,
    )
  } catch (e) {
    Toastify({
      text: '导出失败' + e,
      duration: 3000,
      gravity: 'top',
      position: 'center',
      backgroundColor: 'linear-gradient(to right, #ff5f6d, #ffc371)',
    }).showToast()
  }
}

onMounted(async () => {
  await fetchLabelsAndChats()
})
</script>

<template>
  <div class="space-y-6 overflow-y-auto max-h-128 text-sm text-gray-100">
    <!-- 导出格式 -->
    <div>
      <label class="block text-gray-300 mb-2">导出格式</label>
      <select
        class="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        <option value="excel">Excel</option>
      </select>
    </div>

    <!-- 标签选择 -->
    <div>
      <label class="block text-gray-300 mb-2">选择标签</label>
      <select
        v-model="currentLabel"
        class="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        <option value="All">All</option>
        <option v-for="(item, index) in labelsList" :key="index" :value="item">
          {{ item }}
        </option>
      </select>
    </div>

    <!-- 操作按钮 -->
    <div class="flex gap-2">
      <button
        @click="export_excel"
        class="flex-1 px-4 py-2 bg-emerald-500 rounded-lg hover:bg-emerald-600 transition"
      >
        导出
      </button>
      <button
        @click="preview"
        class="flex-1 px-4 py-2 bg-gray-600 rounded-lg hover:bg-gray-500 transition"
      >
        预览
      </button>
    </div>

    <!-- 预览表格 -->
    <div class="overflow-auto border border-white/10 rounded-lg">
      <table v-if="previewTableData.length" class="w-full border-collapse text-left text-xs">
        <thead class="bg-gray-700/80">
          <tr>
            <th class="px-3 py-2">名称</th>
            <th class="px-3 py-2">手机号</th>
            <th class="px-3 py-2">标签</th>
            <th class="px-3 py-2">群组</th>
            <th class="px-3 py-2">用户</th>
            <th class="px-3 py-2">ID</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, index) in previewTableData"
            :key="index"
            class="odd:bg-white/5 even:bg-white/10 hover:bg-white/20 transition"
          >
            <td class="px-3 py-1">{{ item.name }}</td>
            <td class="px-3 py-1">{{ item.formattedTitle }}</td>
            <td class="px-3 py-1">{{ item.labels.join(', ') }}</td>
            <td class="px-3 py-1">{{ item.isGroup }}</td>
            <td class="px-3 py-1">{{ item.user }}</td>
            <td class="px-3 py-1">{{ item.id }}</td>
          </tr>
        </tbody>
      </table>

      <p v-else class="text-center py-6 text-gray-400">暂无预览数据</p>
    </div>
  </div>
</template>

<style scoped>
select {
  cursor: pointer;
}
</style>
