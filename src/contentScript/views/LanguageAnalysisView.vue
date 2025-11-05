<template>
  <div class="space-y-6 overflow-y-scroll max-h-128">
    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">当前客户</h3>

      <div>
        <div class="space-y-2">
          <label class="flex items-center space-x-2">
            <input
              type="text"
              v-model="currentPhone"
              placeholder="请输入手机号或者昵称"
              class="rounded w-full text-2xl placeholder-white/20"
            />
          </label>
        </div>
      </div>
    </div>

    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">用语分析</h3>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">分析范围</label>
          <div class="space-y-2">
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="analyzeAll" class="rounded" />
              <span class="text-sm text-gray-300">分析所有聊天记录</span>
            </label>
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="analyzeRecent" class="rounded" />
              <span class="text-sm text-gray-300">仅分析最近30天</span>
            </label>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">分析类型</label>
          <div class="grid grid-cols-2 gap-4">
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="sentimentAnalysis" class="rounded" />
              <span class="text-sm text-gray-300">情感分析</span>
            </label>
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="keywordAnalysis" class="rounded" />
              <span class="text-sm text-gray-300">关键词分析</span>
            </label>
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="frequencyAnalysis" class="rounded" />
              <span class="text-sm text-gray-300">频率分析</span>
            </label>
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="languageDetection" class="rounded" />
              <span class="text-sm text-gray-300">语言检测</span>
            </label>
          </div>
        </div>

        <button
          @click="startAnalysis"
          class="w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
        >
          开始分析
        </button>
      </div>
    </div>

    <div class="bg-white/5 rounded-lg p-6">
      <h4 class="text-md font-semibold text-white mb-4">分析结果</h4>
      <div class="space-y-4">
        <div v-if="analysisResult">
          <div class="grid grid-cols-2 gap-4">
            <div class="text-center">
              <div class="text-2xl font-bold text-emerald-400">
                {{ analysisResult.totalMessages }}
              </div>
              <div class="text-sm text-gray-400">总消息数</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-400">{{ analysisResult.avgSentiment }}</div>
              <div class="text-sm text-gray-400">平均情感</div>
            </div>
          </div>

          <div class="mt-4">
            <h5 class="text-sm font-medium text-white mb-2">热门关键词</h5>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="keyword in analysisResult.topKeywords"
                :key="keyword.word"
                class="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded"
              >
                {{ keyword.word }} ({{ keyword.count }})
              </span>
            </div>
          </div>
        </div>
        <div v-else class="text-sm text-gray-400">暂无分析结果</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { wbs } from '../utils/WhatsBotStatus'

const analyzeAll = ref(true)
const analyzeRecent = ref(false)
const sentimentAnalysis = ref(true)
const keywordAnalysis = ref(true)
const frequencyAnalysis = ref(false)
const languageDetection = ref(false)

const analysisResult = ref(null)

const currentPhone = ref<string | undefined>('')

function startAnalysis() {
  console.log('开始分析:', {
    analyzeAll: analyzeAll.value,
    analyzeRecent: analyzeRecent.value,
    sentimentAnalysis: sentimentAnalysis.value,
    keywordAnalysis: keywordAnalysis.value,
    frequencyAnalysis: frequencyAnalysis.value,
    languageDetection: languageDetection.value,
  })

  // 模拟分析结果
  analysisResult.value = {
    totalMessages: 1250,
    avgSentiment: 0.75,
    topKeywords: [
      { word: '谢谢', count: 45 },
      { word: '好的', count: 38 },
      { word: '问题', count: 32 },
      { word: '帮助', count: 28 },
    ],
  }
}
onMounted(async () => {
  if (!wbs.currentPhone) {
    currentPhone.value = ''
  } else {
    currentPhone.value = wbs.currentPhone
  }
})
</script>

<style scoped></style>
