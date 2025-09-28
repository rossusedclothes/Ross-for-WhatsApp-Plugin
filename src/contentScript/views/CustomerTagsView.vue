<template>
  <div class="space-y-6">
    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">客户标签管理</h3>
      
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">添加新标签</label>
          <div class="flex space-x-2">
            <input
              v-model="newTag"
              type="text"
              class="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="输入标签名称..."
            />
            <select
              v-model="newTagColor"
              class="px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="red">红色</option>
              <option value="blue">蓝色</option>
              <option value="green">绿色</option>
              <option value="yellow">黄色</option>
              <option value="purple">紫色</option>
            </select>
            <button
              @click="addTag"
              :disabled="!newTag.trim()"
              class="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              添加
            </button>
          </div>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">现有标签</label>
          <div class="space-y-2">
            <div
              v-for="(tag, index) in tags"
              :key="index"
              class="flex items-center justify-between p-3 bg-white/5 rounded-lg"
            >
              <div class="flex items-center space-x-3">
                <div
                  :class="`w-4 h-4 rounded-full bg-${tag.color}-500`"
                ></div>
                <span class="text-sm text-white">{{ tag.name }}</span>
                <span class="text-xs text-gray-400">({{ tag.count }} 个联系人)</span>
              </div>
              <div class="flex space-x-2">
                <button
                  @click="editTag(index)"
                  class="px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 transition-colors"
                >
                  编辑
                </button>
                <button
                  @click="deleteTag(index)"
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
    
    <div class="bg-white/5 rounded-lg p-6">
      <h4 class="text-md font-semibold text-white mb-4">标签统计</h4>
      <div class="grid grid-cols-2 gap-4">
        <div class="text-center">
          <div class="text-2xl font-bold text-emerald-400">{{ tags.length }}</div>
          <div class="text-sm text-gray-400">总标签数</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-blue-400">{{ totalTaggedContacts }}</div>
          <div class="text-sm text-gray-400">已标记联系人</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'

const newTag = ref('')
const newTagColor = ref('red')
const tags = ref([
  { name: 'VIP客户', color: 'red', count: 12 },
  { name: '潜在客户', color: 'blue', count: 25 },
  { name: '老客户', color: 'green', count: 18 },
  { name: '新客户', color: 'yellow', count: 8 }
])

const totalTaggedContacts = computed(() => {
  return tags.value.reduce((sum, tag) => sum + tag.count, 0)
})

function addTag() {
  if (newTag.value.trim()) {
    tags.value.push({
      name: newTag.value.trim(),
      color: newTagColor.value,
      count: 0
    })
    newTag.value = ''
  }
}

function editTag(index: number) {
  console.log('编辑标签:', tags.value[index])
  // 这里实现编辑标签的逻辑
}

function deleteTag(index: number) {
  tags.value.splice(index, 1)
}
</script>

<style scoped></style>
