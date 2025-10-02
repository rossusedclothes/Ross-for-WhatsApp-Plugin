<template>
  <div class="space-y-6">
    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">常用语管理</h3>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">添加常用语</label>
          <div class="flex space-x-2">
            <select
              v-model="categoryActive"
              class="w-32 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option v-for="category in categories" :key="category.value" :value="category.value">
                {{ category.label }}
              </option>
            </select>
            <input
              v-model="newQuickReply"
              type="text"
              class="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="输入常用语内容..."
            />
            <button
              @click="add"
              :disabled="!newQuickReply.trim()"
              class="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              添加
            </button>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">常用语列表</label>
          <div
            class="w-full overflow-x-scroll h-32 flex flex-row items-center justify-start gap-2 text-gray-300 text-sm font-medium"
          >
            <!--            字体不换行-->
            <button
              class="w-13 h-10 bg-white/10 bg-blue-500 rounded-lg"
              style="text-align: center; white-space: nowrap"
              :class="{ 'bg-emerald-400': categoryActive === category.value }"
              v-for="category in categories"
              @click="categoryActive = category.value"
            >
              {{ category.label }}
            </button>
          </div>

          <div class="space-y-2 max-h-96 overflow-y-scroll">
            <div v-for="(reply, index) in quickReplies" :key="index">
              <div
                v-if="reply.category === categoryActive"
                class="flex items-start justify-start p-3 bg-white/5 rounded-lg"
              >
                <span class="text-sm text-white flex-1">{{ reply.text }}</span>
                <div class="flex space-x-2">
                  <button
                    @click="useQuickReply(reply.text)"
                    class="px-2 py-1 bg-emerald-500 text-white text-xs rounded hover:bg-emerald-600 transition-colors"
                  >
                    使用
                  </button>
                  <button
                    @click="removeQuickReply(index)"
                    class="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition-colors"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white/5 rounded-lg p-6">
      <h4 class="text-md font-semibold text-white mb-4">快速回复设置</h4>
      <div class="space-y-3">
        <label class="flex items-center space-x-2">
          <input type="checkbox" v-model="enableQuickReplyTrans" class="rounded" />
          <span class="text-sm text-gray-300">启用快速回复含义(发生时翻译成目标语言,在翻译中设置)</span>
        </label>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useQuickReplies } from '../hooks/useQuickReplies'

const newQuickReply = ref('')

const {
  quickReplies,
  addQuickReply,
  useReply,
  sortedByUsage,
  repliesByCategory,
  categories,
  addCategory,
  deleteCategory,
} = useQuickReplies()

const enableQuickReplyTrans = ref(true)
const categoryActive = ref('common')

function add() {
  if (newQuickReply.value.trim()) {
    addQuickReply(newQuickReply.value.trim(), categoryActive.value)
    newQuickReply.value = ''
  }
}
function removeQuickReply(index: number) {
  quickReplies.value.splice(index, 1)
}

function useQuickReply(reply: string) {
  console.log('使用快速回复:', reply)
  // 这里实现使用快速回复的逻辑
}

async function loadStorange() {
  const data = await chrome.storage.sync.get([
    'quickReplies',
    'enableQuickReply',
  ])
}

onMounted(async () => {
  await loadStorange()
})

onUnmounted(() => {
  chrome.storage.sync.set({
    quickReplies: quickReplies.value,
    enableQuickReplyTrans: enableQuickReplyTrans.value,
  })
})
</script>

<style scoped></style>
