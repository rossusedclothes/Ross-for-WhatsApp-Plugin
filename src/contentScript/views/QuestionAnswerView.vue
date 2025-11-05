<script setup lang="ts">
import eventBus from '../eventBus'

function toggleQuestionForm() {
  eventBus.emit('questionAnswerToggle')
}
</script>

<template>
  <div class="space-y-6">
    <div class="bg-white/5 rounded-lg p-6">
      <h3 class="text-lg font-semibold text-white mb-4">问题配置</h3>
      <div class="space-y-4">
        <div>
          <label
            class="block text-sm font-medium text-gray-300 mb-2 btn btn-primary"
            @click="toggleQuestionForm"
            >配置流程</label
          >
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
