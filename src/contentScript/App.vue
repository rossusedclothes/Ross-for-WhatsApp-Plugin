<template>
  <div>
    <TopTabs @select="onSelect" />
    <popup></popup>
    <QuestionAnswer></QuestionAnswer>
  </div>
</template>

<script setup lang="ts" name="App">
import { onUnmounted, ref } from 'vue'
import TopTabs from './TopTabs.vue'
import Popup from './componses/Popup.vue'
import { wbs } from './utils/WhatsBotStatus'
import QuestionAnswer from './componses/QuestionAnswer.vue'

const activeTab = ref<'overview' | 'contacts' | 'automation' | 'settings'>('overview')

function onSelect(key: 'overview' | 'contacts' | 'automation' | 'settings') {
  activeTab.value = key
}

onUnmounted(() => {
  wbs.setStore()
})
</script>

<style scoped>
/* 保持容器透明，不干扰页面布局 */
</style>
