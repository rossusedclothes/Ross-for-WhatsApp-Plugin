<template>
  <div class="space-y-6">
    <div class="bg-white/5 rounded-lg p-6">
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
              <option value="zh">中文</option>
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
      <h4 class="text-md font-semibold text-white mb-4">翻译结果</h4>
      <div class="bg-white/10 rounded-lg p-4">
        <p class="text-white">{{ translationResult }}</p>
      </div>
    </div>

    <div class="bg-white/5 rounded-lg p-6">
      <h4 class="text-md font-semibold text-white mb-4">翻译设置</h4>
      <div class="space-y-3">
        <label class="flex items-center space-x-2">
          <input type="checkbox" v-model="autoTranslate" class="rounded" />
          <span class="text-sm text-gray-300">自动翻译接收的消息</span>
        </label>
        <label class="flex items-center space-x-2">
          <input type="checkbox" v-model="showOriginal" class="rounded" />
          <span class="text-sm text-gray-300">显示原文</span>
        </label>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { mymemoryTranslate } from '../translate'

const sourceLanguage = ref('auto')
const targetLanguage = ref('en')
const textToTranslate = ref('')
const translationResult = ref('')
const autoTranslate = ref(false)
const showOriginal = ref(true)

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
  translationResult.value = await mymemoryTranslate(textToTranslate.value, param)
}
</script>

<style scoped></style>
