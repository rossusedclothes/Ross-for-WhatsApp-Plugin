<template>
  <div>
    <TopTabs @select="onSelect" />
    <popup></popup>
    <QuestionAnswer></QuestionAnswer>
    <!--    <Popup-->
    <!--      ref="popupRef"-->
    <!--      v-model="visible"-->
    <!--      title="提示标题"-->
    <!--      content="这是测试文本"-->
    <!--      @confirm="handleConfirm"-->
    <!--      @cancel="handleCancel"-->
    <!--    />-->
  </div>
</template>

<script setup lang="ts" name="App">
import { onMounted, onUnmounted, ref } from 'vue'
import TopTabs from './TopTabs.vue'
import Popup from './componses/Popup.vue'
import { wbs } from './utils/WhatsBotStatus'
import QuestionAnswer from './componses/QuestionAnswer.vue'
import { ws } from './utils/ws'
import Toastify from 'toastify-js'
import { copyToClipboard } from './utils/common'

const activeTab = ref<'overview' | 'contacts' | 'automation' | 'settings'>('overview')
const popupRef = ref<InstanceType<typeof Popup> | null>(null)

function onSelect(key: 'overview' | 'contacts' | 'automation' | 'settings') {
  activeTab.value = key
}
const visible = ref(false)

function showPopup() {
  visible.value = true
}

function handleConfirm() {
  console.log('确认操作')
}

function handleCancel() {
  //span selectable-text copyable-text xkrh14z
  //data-tab="11" aria-label="发送"
  const element = document.querySelector('[data-tab="11"][aria-label="发送"]') as HTMLElement
  console.log(element)
  if (element) {
    const originalClick = element.click
    element.click = function () {
      // 先执行你的方法
      const span = document.querySelector(
        '.span.selectable-text.copyable-text.xkrh14z',
      ) as HTMLElement
      console.log(span.innerText)
      span.textContent = '测试文本'
      // 再执行原始的点击逻辑
      return originalClick.call(this)
    }
  }
}

function listenerReply(response: any) {
  console.log(response)
  const data = JSON.parse(response.value)
  console.log(data)
  if (data && data.status === 200) {
    Toastify({
      text: `${data.message}`,
      duration: -1,
      newWindow: true,
      close: true,
      gravity: 'top', // `top` or `bottom`
      position: 'center', // `left`, `center` or `right`
      stopOnFocus: true, // Prevents dismissing of toast on hover
      style: {
        background: '#4faf47',
      },
      onClick: function () {
        copyToClipboard(data.data.user_id)
      },
    }).showToast()
  } else {
    Toastify({
      text: `${data.message}`,
      duration: -1,
      newWindow: true,
      close: true,
      gravity: 'top', // `top` or `bottom`
      position: 'center', // `left`, `center` or `right`
      stopOnFocus: true, // Prevents dismissing of toast on hover
      style: {
        background: 'darkred',
      },
      onClick: function () {},
    }).showToast()
  }
}
onMounted(() => {
  ws.on('reply', listenerReply)

})

onUnmounted(() => {
  ws.off('reply', listenerReply)
  wbs.setStore()
})
</script>

<style scoped>
/* 保持容器透明，不干扰页面布局 */
</style>
