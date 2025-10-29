<template>
  <div class="space-y-6 overflow-y-scroll max-h-128">
    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">
        过滤客户
        <button class="btn-primary transition-colors" @click="refresh(true)">刷新</button>
      </h3>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2"
            >手机号(1-n个手机号或者称呼，每行一个) example: <br />
            jack 1 <br />
            12345678901 <br />
            jack 2 <br />
            12345678902 <br />
          </label>
          <textarea
            v-model="filterPhoneNumbers"
            rows="6"
            class="w-full h-24 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
    <div>
      <div class="bg-white/5 rounded-lg p-6">
        <label class="block text-sm font-medium text-gray-300 mb-2">根据标签查询</label>
        <select
          class="mt-2 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          v-model="currentLabel"
          @change="changeLabel"
        >
          <option value="All">全部</option>
          <option
            v-for="(item, index) in labelList"
            :label="item.name"
            :value="item.id"
            :key="item.id"
          ></option>
        </select>
        <textarea
          v-model="formattedTitles"
          rows="6"
          class="mt-2 w-full h-24 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        ></textarea>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue'
import { wbs } from '../utils/WhatsBotStatus'
import { getChatListApi, getLabelsAndChatsApi, getLabelsApi, setFilterPhone } from '../api/wa'
import Toastify from 'toastify-js'

const filterPhoneNumbers = ref<string>()
const currentLabel = ref<string>('All')
const labelList = reactive<any[]>([])
const chatList = reactive<any[]>([])
const formattedTitles = ref<string>()
const changeLabel = async () => {
  console.log(currentLabel.value)
  /*
      {
      "name": null,
      "formattedTitle": "+252 61 7741518",
      "user": "252617741518",
      "serialized": "252617741518@c.us",
      "labels": []
    },
  * */
  let filterChatList = []
  if (currentLabel.value != 'All') {
    filterChatList = chatList
      .filter((item) => {
        return item.labels.includes(currentLabel.value)
      })
      .map((item) => {
        return item.formattedTitle
      })
  } else {
    filterChatList = chatList.map((item) => {
      return item.formattedTitle
    })
  }
  formattedTitles.value = filterChatList.join('\n')
}

const fetchChatList = async () => {
  chatList.splice(0, chatList.length)
  const { status, data } = await getChatListApi()
  if (status === 'ok' && Array.isArray(data)) {
    chatList.push(...data)
  }
}

const fetchLabels = async () => {
  labelList.splice(0, labelList.length)
  const { status, data } = await getLabelsApi()
  if (status === 'ok' && Array.isArray(data)) {
    labelList.push(...data)
  }
}

async function setFilterPhoneNumbers() {
  const numbers: string[] = filterPhoneNumbers.value?.split('\n')?.filter((num) => num.trim()) ?? []
  const resp = await setFilterPhone({
    phoneNumbers: numbers?.join(','),
  })
  // 清空
  if (resp.status === 'ok') {
    wbs.phoneFilter = [...numbers]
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
  } else {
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
function refresh(toast: boolean) {
  const numbers = wbs.phoneFilter
  filterPhoneNumbers.value = numbers?.join('\n')
  if (toast) {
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
}

onMounted(async () => {
  refresh(false)
  await fetchLabels()
  await fetchChatList()
})
</script>

<style scoped></style>
