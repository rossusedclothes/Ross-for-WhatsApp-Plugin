<script setup lang="ts" name="ReBotFabButton">
import { onMounted, onUnmounted, ref } from 'vue'

const buttonRef = ref<HTMLButtonElement | null>(null)
const divChatBox = ref<HTMLElement | null>(null)

// 注入按鈕
const injectNotifyButton = () => {
  const parentButton = document.querySelector(
    'div[tabindex="-1"].x9f619.x12lumcd.x1qrby5j.xeuugli.x6prxxf.x1fcty0u.x1fc57z9.xk7ee7b.x1716072.x1ygal6x.x89wmna.x1rbbhm9.x13fuv20',
  )
  if (!parentButton) return
  if (parentButton.querySelector('button[aria-label="ReBot"]')) {
    return
  }
  buttonRef.value = document.createElement('button')
  buttonRef.value.type = 'button'
  buttonRef.value.textContent = '🤖'
  buttonRef.value.setAttribute('aria-label', 'ReBot')
  buttonRef.value.classList.add(
    'flex',
    'justify-center',
    'items-center',
    'text-white',
    'text-2xl',
    'rounded-full',
    'hover:bg-white/20',
  )
  buttonRef.value.addEventListener('click', () => {
    console.log('ReBotFabButton click')
  })
  parentButton.insertBefore(buttonRef.value, parentButton.firstChild)
  if (divChatBox.value) {
    const rect = buttonRef.value.getBoundingClientRect()
    divChatBox.value.style.cssText = `
  position: fixed;
  bottom: 70px;
  left: ${rect.right - buttonRef.value.offsetLeft}px;
  `
    console.log('divChatBox', divChatBox.value)
    console.log('buttonRef.value', rect.top, rect.right)
  }
}
// 定時器
let interval: any = null

onMounted(() => {
  interval = setInterval(() => {
    injectNotifyButton()
  }, 1000)
})
onUnmounted(() => {
  clearInterval(interval)
})
</script>

<template>
  <div ref="divChatBox" id="divChatBox" v-if="false">
    <div>
      chatlist
      <div v-for="() in 10">
        <div>hello</div>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
