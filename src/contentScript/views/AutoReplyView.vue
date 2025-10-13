<template>
  <div class="space-y-6 overflow-y-scroll max-h-128">
    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">自动回复设置</h3>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">启用自动回复</label>
          <div class="flex items-center space-x-4">
            <label class="flex items-center space-x-2">
              <input type="radio" v-model="autoReplyEnabled" value="true" class="rounded" />
              <span class="text-sm text-gray-300">启用</span>
            </label>
            <label class="flex items-center space-x-2">
              <input type="radio" v-model="autoReplyEnabled" value="false" class="rounded" />
              <span class="text-sm text-gray-300">禁用</span>
            </label>
          </div>
        </div>

        <!--        <div v-if="autoReplyEnabled === 'true'">
          <label class="block text-sm font-medium text-gray-300 mb-2">回复消息</label>
          <textarea
            v-model="replyMessage"
            class="w-full h-24 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="输入自动回复的消息内容..."
          ></textarea>
        </div>
        
        <div v-if="autoReplyEnabled === 'true'">
          <label class="block text-sm font-medium text-gray-300 mb-2">触发条件</label>
          <div class="space-y-2">
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="triggerKeywords" class="rounded">
              <span class="text-sm text-gray-300">关键词触发</span>
            </label>
            <div v-if="triggerKeywords" class="ml-6">
              <input
                v-model="keywords"
                type="text"
                class="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="输入关键词，用逗号分隔"
              />
            </div>
            <label class="flex items-center space-x-2">
              <input type="checkbox" v-model="triggerTime" class="rounded">
              <span class="text-sm text-gray-300">时间触发</span>
            </label>
          </div>
        </div>
        
        <div v-if="autoReplyEnabled === 'true'">
          <label class="block text-sm font-medium text-gray-300 mb-2">延迟时间（秒）</label>
          <input
            v-model="delayTime"
            type="number"
            min="0"
            max="300"
            class="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="0"
          />
        </div>
        
        <button
          @click="saveAutoReply"
          class="w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
        >
          保存设置
        </button>-->
      </div>
    </div>

    <div class="bg-white/5 rounded-lg p-6">
      <h4 class="text-md font-semibold text-white mb-4">自动回复统计</h4>
      <div class="grid grid-cols-2 gap-4">
        <div class="text-center">
          <div class="text-2xl font-bold text-emerald-400">{{ totalReplies }}</div>
          <div class="text-sm text-gray-400">今日回复</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-blue-400">{{ activeRules }}</div>
          <div class="text-sm text-gray-400">活跃规则</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const autoReplyEnabled = ref('false')
const replyMessage = ref('')
const triggerKeywords = ref(false)
const triggerTime = ref(false)
const keywords = ref('')
const delayTime = ref(0)
const totalReplies = ref(0)
const activeRules = ref(0)

function saveAutoReply() {
  console.log('保存自动回复设置:', {
    enabled: autoReplyEnabled.value,
    message: replyMessage.value,
    keywords: keywords.value,
    delay: delayTime.value,
  })
  // 这里实现保存逻辑
}
</script>

<style scoped></style>
