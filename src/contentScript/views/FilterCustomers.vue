<template>
  <div class="space-y-6 overflow-y-scroll max-h-128">
    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">过滤客户
        <button class="btn-primary transition-colors" @click="refresh">刷新</button>
      </h3>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">手机号(多个手机号使用英文逗号,分开)</label>
          <textarea
            v-model="filterPhoneNumbers"
            class="w-full h-24 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="1-n个手机号或者称呼，每行一个
示例:
+86 123 1234 12345
Facebook
+86 423 1234 12345
Wati Hong Kong
"
          ></textarea>
          <button
            @click="setFilterPhoneNumbers"
            class="mt-4 w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            设置
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { wbs } from '../utils/WhatsBotStatus'
import { setFilterPhone } from '../api/wa'
import Toastify from 'toastify-js'

const filterPhoneNumbers = ref()

async function setFilterPhoneNumbers() {
  const resp = await setFilterPhone({
    phoneNumbers: filterPhoneNumbers.value.join(',')
  })
  if (resp.status === "ok") {
    wbs.phoneFilter = filterPhoneNumbers.value
    wbs.setStore()
    Toastify({
      text: '设置成功',
      duration: 3000,
      newWindow: true,
      close: true,
      gravity: 'top',
      position: 'center',
      backgroundColor: 'green',
      stopOnFocus: true,
    }).showToast()
  }else{
    Toastify({
      text: '设置失败',
      duration: 3000,
      newWindow: true,
      close: true,
      gravity: 'top',
      position: 'center',
      backgroundColor: '#ef4444',
      stopOnFocus: true,
    }).showToast()
  }
}
function refresh() {
  filterPhoneNumbers.value = wbs.phoneFilter
  Toastify({
    text: '刷新成功',
    duration: 3000,
    newWindow: true,
    close: true,
    gravity: 'top',
    position: 'center',
    backgroundColor: 'green',
    stopOnFocus: true,
  }).showToast()
}

onMounted(async () => {
  filterPhoneNumbers.value = wbs.phoneFilter
})
</script>

<style scoped></style>
