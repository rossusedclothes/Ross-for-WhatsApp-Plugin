<template>
  <div class="space-y-6 overflow-y-scroll max-h-128">
    <div class="bg-white/5 rounded-lg p-6">
      <div class="mb-4">
        <h3 class="text-lg font-semibold text-white mb-4">翻译方式</h3>
        <select
          v-model="translateMethod"
          class="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="GLM-4 Flash">GLM-4 Flash</option>
          <option value="DeepSeek-V3.1-Terminus">DeepSeek-V3.1-Terminus</option>
          <option value="Google Translate">Google Translate</option>
          <option value="mymemory">MyMemory Translate</option>
        </select>
      </div>

      <h3 class="text-lg font-semibold text-white mb-4">翻译设置</h3>

      <div class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">源语言</label>
            <select
              v-model="sourceLanguage"
              class="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="auto">自动检测</option>
              <option value="zh">中文</option>
              <option value="en">英语</option>
              <option value="ja">日语</option>
              <option value="ko">韩语</option>
              <option value="es">西班牙语</option>
              <option value="fr">法语</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">目标语言</label>
            <select
              v-model="targetLanguage"
              class="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="zh" selected>中文</option>
              <option value="en">英语</option>
              <option value="ja">日语</option>
              <option value="ko">韩语</option>
              <option value="es">西班牙语</option>
              <option value="fr">法语</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">要翻译的文本</label>
          <textarea
            v-model="textToTranslate"
            class="w-full h-24 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="输入要翻译的文本..."
          ></textarea>
        </div>

        <button
          @click="translateText"
          :disabled="!textToTranslate.trim()"
          class="w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          翻译文本
        </button>
      </div>
    </div>

    <div v-if="translationResult" class="bg-white/5 rounded-lg p-6">
      <div class="flex items-center justify-between w-full">
        <h4 class="text-md font-semibold text-white mb-4">翻译结果</h4>
        <h4 class="text-md font-semibold text-white mb-4">
          <button
            class="w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            @click="copyText"
          >
            复制
          </button>
        </h4>
      </div>
      <div class="bg-white/10 rounded-lg p-1 overflow-y-scroll max-w-full">
        <textarea
          v-model="translationResult"
          class="w-full h-24 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        ></textarea>
      </div>
    </div>

    <div class="bg-white/5 rounded-lg p-6">
      <h4 class="text-md font-semibold text-white mb-4">翻译设置</h4>
      <div class="space-y-3">
        <label class="flex items-center space-x-2">
          <input type="checkbox" v-model="autoTranslateIn" class="rounded" />
          <span class="text-sm text-gray-300">自动翻译接收的消息</span>
        </label>
        <label class="flex items-center space-x-2">
          <input type="checkbox" v-model="autoTranslateOut" class="rounded" />
          <span class="text-sm text-gray-300">自动翻译发送的消息</span>
        </label>
        <!--        <label class="flex items-center space-x-2">-->
        <!--          <input type="checkbox" v-model="showOriginal" class="rounded" />-->
        <!--          <span class="text-sm text-gray-300">显示原文</span>-->
        <!--        </label>-->
      </div>
    </div>

    <div v-if="translationResult" class="bg-white/5 rounded-lg p-6">
      <div class="flex items-center justify-between w-full">
        <h4 class="text-md font-semibold text-white mb-4">翻译结果</h4>
        <h4 class="text-md font-semibold text-white mb-4">
          <button
            class="w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            @click="copyText"
          >
            复制
          </button>
        </h4>
      </div>
      <div class="bg-white/10 rounded-lg p-4">
        <p class="text-white">{{ translationResult }}</p>
      </div>
    </div>

    <div class="bg-white/5 rounded-lg p-6">
      <h4 class="text-md font-semibold text-white mb-4">
        <button
          class="w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          @click="translateCurrentPanel"
        >
          翻译当前聊天内容
        </button>
      </h4>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onBeforeUnmount, ref, watchEffect } from 'vue'
import { glm4FlashTranslate, observeMessageOut, translate } from '../translate'
import { wbs } from '../utils/WhatsBotStatus'

const translateMethod = ref(wbs.translation.translateMethod)
const sourceLanguage = ref(wbs.translation.sourceLanguage)
const targetLanguage = ref(wbs.translation.targetLanguage)
const textToTranslate = ref('')
const translationResult = ref('')
const autoTranslateIn = ref(wbs.translation.autoTranslateIn)
const autoTranslateOut = ref(wbs.translation.autoTranslateOut)
const showOriginal = ref(wbs.translation.showOriginal)

async function translateText() {
  console.log(
    '翻译文本:',
    textToTranslate.value,
    '从',
    sourceLanguage.value,
    '到',
    targetLanguage.value,
  )
  // 这里实现翻译逻辑
  // 模拟翻译结果
  const param = `${sourceLanguage.value}|${targetLanguage.value}`
  translationResult.value = await glm4FlashTranslate(textToTranslate.value, param)
}
async function copyText() {
  //   复制到剪切板
  try {
    await navigator.clipboard.writeText(translationResult.value)
    console.log('内容已复制到剪贴板')
    return true
  } catch (err) {
    console.error('复制失败:', err)
    return false
  }
}

function translateCurrentPanel() {
  const messageInList = document.querySelectorAll('div.message-in')
  const messageOutList = document.querySelectorAll('div.message-out')
  translate(messageInList)
  translate(messageOutList)
}

watchEffect(() => {
  wbs.translation = {
    translateMethod: translateMethod.value,
    sourceLanguage: sourceLanguage.value,
    targetLanguage: targetLanguage.value,
    autoTranslateIn: autoTranslateIn.value,
    autoTranslateOut: autoTranslateOut.value,
    showOriginal: showOriginal.value,
  }
  wbs.setStore()
  observeMessageOut() // 触发翻译
})

onBeforeUnmount(() => {
  wbs.setStore()
})
</script>

<style scoped></style>
