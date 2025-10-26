<script setup lang="ts" name="notify">
import { copyToClipboard } from '../utils/common'
import { onMounted, onUnmounted, ref } from 'vue'
import { ws } from '../utils/ws'
import { wbs } from '../utils/WhatsBotStatus'

const props = defineProps({
  message: {
    type: Object,
    required: true,
    default: () => {
      return {
        label: '',
        value: '',
      }
    },
  },
})

const dialog = ref(false)

const notifyMessage = ref<Array<any>>([])

const loading = () => {
  chrome.storage.local.get('notifyMessage', (data) => {
    if (data.notifyMessage) {
      notifyMessage.value = Object.values(data.notifyMessage)
    }
  })
}
const openDialog = () => {
  dialog.value = !dialog.value
}
const setStore = () => {
  chrome.storage.local.set({ notifyMessage: notifyMessage.value })
}

const listenerFilterPhone = (response: any) => {
  const data = JSON.parse(response.value)
  console.log('listenerFilterPhone', data)
  if (data && data.filter_phone) {
    wbs.phoneFilter = data.filter_phone
    console.log('data.filter_phone ', data.filter_phone)
  }
}

onMounted(() => {
  ws.on('filter_phone', listenerFilterPhone)
  loading()
})
onUnmounted(() => {
  ws.off('filter_phone', listenerFilterPhone)
})
</script>

<template>
  <div
    style="position: fixed; top: 6%; left: 10%; background-color: rgba(0, 0, 0, 0.5)"
    class="rounded-2xl"
  >
    <nav>
      <button class="btn" v-if="dialog" @click="openDialog">关闭通知</button>
      <button class="btn btn-primary" v-else @click="openDialog">打开通知</button>
    </nav>
  </div>

  <div
    class="rounded"
    style="
      position: fixed;
      top: 5%;
      left: 40%;
      width: 40rem;
      height: 20rem;
      background-color: rgba(0, 0, 0, 0.5);
      pointer-events: none;
      overflow: auto;
    "
    :style="{
      'pointer-events': dialog ? 'auto' : 'none',
    }"
    v-if="dialog"
  >
    <div class="flex justify-between items-center text-white text-2xl">
      <span></span>
      <span>👓通知</span>
      <span @click="openDialog">❌</span>
    </div>
    <div class="flex justify-center items-start">
      <div class="flex flex-col">
        <div
          style="background-color: green"
          class="flex items-center justify-between m-2 h-6 px-2.5 rounded-md border border-white/10 bg-white/10"
          v-for="(notify, index) in notifyMessage"
          :key="notify.value"
        >
          <span
            class="hover:scale-110"
            @click="
              () => {
                notifyMessage.splice(index, 1)
                setStore()
              }
            "
            >❌</span
          >
          <button
            class="text-white transition-all duration-150 hover:scale-105"
            @click="copyToClipboard(notify.value)"
          >
            {{ notify.label }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
