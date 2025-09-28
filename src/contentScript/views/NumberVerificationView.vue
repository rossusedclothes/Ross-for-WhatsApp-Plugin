<template>
  <div class="space-y-6">
    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">号码验证</h3>
      
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">手机号码</label>
          <input
            v-model="phoneNumber"
            type="tel"
            class="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="请输入手机号码"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">验证类型</label>
          <select
            v-model="verificationType"
            class="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="whatsapp">WhatsApp 验证</option>
            <option value="phone">手机号验证</option>
            <option value="both">双重验证</option>
          </select>
        </div>
        
        <button
          @click="verifyNumber"
          :disabled="!phoneNumber.trim()"
          class="w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          开始验证
        </button>
      </div>
    </div>
    
    <div class="bg-white/5 rounded-lg p-6">
      <h4 class="text-md font-semibold text-white mb-4">验证结果</h4>
      <div v-if="verificationResult" class="space-y-2">
        <div class="flex justify-between text-sm">
          <span class="text-gray-400">号码:</span>
          <span class="text-white">{{ verificationResult.phone }}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-gray-400">状态:</span>
          <span :class="verificationResult.isValid ? 'text-green-400' : 'text-red-400'">
            {{ verificationResult.isValid ? '有效' : '无效' }}
          </span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-gray-400">WhatsApp:</span>
          <span :class="verificationResult.hasWhatsApp ? 'text-green-400' : 'text-red-400'">
            {{ verificationResult.hasWhatsApp ? '已注册' : '未注册' }}
          </span>
        </div>
      </div>
      <div v-else class="text-sm text-gray-400">
        暂无验证结果
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

const phoneNumber = ref('')
const verificationType = ref('whatsapp')
const verificationResult = ref(null)

function verifyNumber() {
  console.log('验证号码:', phoneNumber.value, '类型:', verificationType.value)
  // 这里实现验证逻辑
  // 模拟验证结果
  verificationResult.value = {
    phone: phoneNumber.value,
    isValid: true,
    hasWhatsApp: true
  }
}
</script>

<style scoped></style>
