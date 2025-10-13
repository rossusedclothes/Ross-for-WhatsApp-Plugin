<template>
  <div class="space-y-6 overflow-y-scroll max-h-128">
    <div class="bg-white/5 rounded-lg p-6">
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2"
            >您在使用中遇到的问题或者建议</label
          >
          <textarea
            v-model="text"
            class="w-full h-24 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="输入文本..."
          ></textarea>
        </div>
        <button
          @click="submit"
          :disabled="!text.trim()"
          class="w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          提交
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { postFeedback } from '../api/wa'
import Toastify from 'toastify-js'

const text = ref('')

const submit = async () => {
  console.log('提交文本：', text.value)
  const resp = await postFeedback({ text: text.value })
  console.log(resp)
  if (resp.status === 'ok') {
    Toastify({
      text: '提交成功,感谢您的反馈',
      duration: 3000,
      newWindow: true,
      gravity: 'top',
      position: 'right',
      style: { background: 'linear-gradient(to right, #00b09b, #96c93d)' },
    }).showToast()
  } else {
    Toastify({
      text: '提交失败: ' + resp.message,
      duration: 3000,
      newWindow: true,
      gravity: 'top',
      position: 'right',
      style: { background: 'linear-gradient(to right, #ff416c, #ff4b2b)' },
    }).showToast()
  }

  text.value = ''
}
</script>

<style scoped></style>
