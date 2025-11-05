<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 w-96">
    <div class="max-w-4xl">
      <div class="grid md:grid-cols-2 gap-8">
        <div class="flex flex-row items-center justify-center gap-6">
          <div
            v-for="(item, index) in popupList"
            :key="index"
            class="crx-tab-button-item"
            :class="{ 'crx-tab-button-item-active': item.active }"
            @click="activeName = item.name"
          >
            <h2 class="text-2xl font-semibold text-gray-800 mb-6 btn-primary">{{ item.name }}</h2>
          </div>
        </div>
        <div v-if="activeName === '申请注册码'" class="bg-white rounded-lg p-6">
          <form @submit.prevent="applyCode" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">用户名</label>
              <input
                v-model="applyForm.username"
                type="text"
                required
                placeholder="请输入用户名"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">邮箱|手机号</label>
              <input
                v-model="applyForm.contact"
                :type="inputType"
                required
                :placeholder="inputPlaceholder"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            <button
              type="submit"
              class="w-full bg-blue-600 text-white py-2 px-4 btn-primary rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              申请注册码
            </button>
          </form>

          生成的注册码
          <div v-if="generatedCode" class="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p class="text-sm text-green-800 mb-2">注册码已生成：</p>
            <div class="flex items-center gap-2">
              <code
                class="flex-1 text-lg font-mono font-semibold text-green-900 bg-white px-3 py-2 rounded border border-green-300"
              >
                {{ generatedCode }}
              </code>
              <button
                @click="copyCode"
                class="px-3 py-2 bg-green-600 btn-primary text-white rounded hover:bg-green-700 transition-colors text-sm"
              >
                复制
              </button>
            </div>
          </div>

          {{ resultMessage }}
          <div v-if="copySuccess" class="mt-2 text-sm text-green-600">✓ 已复制到剪贴板</div>
        </div>

        <div v-else class="bg-white rounded-lg p-6">
          <form @submit.prevent="activateCode" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">注册码</label>
              <input
                v-model="activateForm.code"
                type="text"
                required
                placeholder="请输入注册码"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none font-mono"
              />
            </div>

            <button
              type="submit"
              class="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg btn-primary hover:bg-indigo-700 transition-colors font-medium"
            >
              激活注册码
            </button>
          </form>

          激活结果提示
          <div
            v-if="activateMessage"
            :class="[
              'mt-6 p-4 rounded-lg border',
              activateSuccess ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200',
            ]"
          >
            <p
              :class="['text-sm font-medium', activateSuccess ? 'text-green-800' : 'text-red-800']"
            >
              {{ activateSuccess ? '✓' : '✗' }} {{ activateMessage }}
            </p>
          </div>

          已激活列表
          <div v-if="activatedCodes.length > 0" class="mt-6">
            <h3 class="text-sm font-medium text-gray-700 mb-3">已激活的注册码：</h3>
            <div class="space-y-2 max-h-48 overflow-y-auto">
              <div
                v-for="(item, index) in activatedCodes"
                :key="index"
                class="p-3 bg-gray-50 rounded border border-gray-200"
              >
                <code class="text-sm font-mono text-gray-800">{{ item.code }}</code>
                <p class="text-xs text-gray-500 mt-1">{{ item.time }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { postActivationCodeApply } from '../contentScript/api/activecode/activecode.ts'

const popupList = ref([
  {
    name: '申请注册码',
    icon: 'mdi-file-document-outline',
    active: true,
  },
  {
    name: '激活注册码',
    icon: 'mdi-lock-open-outline',
    active: true,
  },
])
const activeName = ref('申请注册码')
const resultMessage = ref('')
const applyForm = ref({
  username: '',
  contact: '',
})

const activateForm = ref({
  code: '',
})

const generatedCode = ref('')
const copySuccess = ref(false)
const activateMessage = ref('')
const activateSuccess = ref(false)
const activatedCodes = ref([])

const inputPlaceholder = computed(() => {
  return inputType.value === 'tel' ? '请输入手机号' : '请输入邮箱'
})
const handleInputChange = (event) => {
  const value = event.target.value
  // 可以根据需要添加格式验证
  console.log('当前输入:', value, '类型:', inputType.value)
}
const inputType = computed(() => {
  if (/^\d/.test(applyForm.value.contact)) {
    return 'tel'
  }
  if (applyForm.value.contact.includes('@')) {
    return 'email'
  }
  return 'text'
})

// 生成注册码
const generateCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = ''
  for (let i = 0; i < 16; i++) {
    if (i > 0 && i % 4 === 0) code += '-'
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// 申请注册码
const applyCode = async () => {
  if (!applyForm.value.username || !applyForm.value.contact) {
    return
  }
  const resp = await postActivationCodeApply(applyForm.value)
  console.log(resp)
  if (resp.data && resp.code === 200 && resp.message === 'success') {
    generatedCode.value = resp.data.code
    copySuccess.value = false
    resultMessage.value = `成功申请试用激活码`
  } else {
    generatedCode.value = resp.data.code
    copySuccess.value = false
    resultMessage.value = `试用激活码已申请过`
  }
  // generatedCode.value = generateCode()
  // copySuccess.value = false
}

// 复制注册码
const copyCode = async () => {
  try {
    await navigator.clipboard.writeText(generatedCode.value)
    copySuccess.value = true
    setTimeout(() => {
      copySuccess.value = false
    }, 2000)
  } catch (err) {
    console.error('复制失败:', err)
  }
}

// 激活注册码
const activateCode = () => {
  const code = activateForm.value.code.trim()

  if (!code) {
    activateMessage.value = '请输入注册码'
    activateSuccess.value = false
    return
  }

  // 检查格式
  const codePattern = /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/
  if (!codePattern.test(code)) {
    activateMessage.value = '注册码格式不正确'
    activateSuccess.value = false
    return
  }

  // 检查是否已激活
  const alreadyActivated = activatedCodes.value.some((item) => item.code === code)
  if (alreadyActivated) {
    activateMessage.value = '该注册码已被激活'
    activateSuccess.value = false
    return
  }

  // 激活成功
  activateSuccess.value = true
  activateMessage.value = '注册码激活成功！'

  activatedCodes.value.unshift({
    code: code,
    time: new Date().toLocaleString('zh-CN'),
  })

  activateForm.value.code = ''
}
</script>
