<template>
  <div v-if="visible" class="popup-overlay">
    <div class="popup-box">
      <slot>这是通知内容</slot>
      <button @click="hide">关闭</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

// 控制显示状态
const visible = ref(false);

// 提供方法给外部调用
 function show() {
  visible.value = true;
}
 function hide() {
  visible.value = false;
}
</script>

<style scoped>
.popup-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999999;
}
.popup-box {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}
</style>
