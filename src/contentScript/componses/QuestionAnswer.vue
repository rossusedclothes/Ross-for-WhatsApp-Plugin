<script setup lang="ts">
const props = defineProps({
  display: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <div v-if="display">
    <div
      style="
        position: fixed;
        top: 5%;
        left: 15%;
        width: 50%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.5);
      "
      :style="{
        'pointer-events': display ? 'auto' : 'none',
      }"
      class="space-y-6 overflow-y-scroll max-h-128"
    >
      <div>
        <span>问答配置</span>
      </div>
    </div>
  </div>
</template>
