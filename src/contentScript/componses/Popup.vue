<template>
  <teleport to="body" v-if="visible">
    <div
      class="popup-overlay"
      @click="handleOverlayClick"
    >
      <div
        ref="popupRef"
        class="popup-box"
        :class="[`popup-${placement}`, customClass]"
        :style="popupStyle"
        @click.stop
      >
        <!-- 标题区域 -->
        <div v-if="title || $slots.title" class="popup-header">
          <slot name="title">
            <span class="popup-title">{{ title }}</span>
          </slot>
          <button
            v-if="showClose"
            class="popup-close"
            @click="hide"
          >
            ×
          </button>
        </div>

        <!-- 内容区域 -->
        <div class="popup-content">
          <slot>
            <div v-html="content"></div>
          </slot>
        </div>

        <!-- 底部按钮区域 -->
        <div v-if="showFooter || $slots.footer" class="popup-footer">
          <slot name="footer">
            <button
              v-if="showCancel"
              class="popup-btn popup-btn-cancel"
              @click="handleCancel"
            >
              {{ cancelText }}
            </button>
            <button
              class="popup-btn popup-btn-confirm"
              @click="handleConfirm"
            >
              {{ confirmText }}
            </button>
          </slot>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  watch,
  nextTick,
  onMounted,
  onUnmounted
} from 'vue'

// Props 定义
interface Props {
  modelValue?: boolean
  placement?: 'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'right'
  title?: string
  content?: string
  width?: string | number
  customClass?: string
  showClose?: boolean
  showFooter?: boolean
  showCancel?: boolean
  confirmText?: string
  cancelText?: string
  closeOnClickOverlay?: boolean
  closeOnPressEscape?: boolean
  appendToBody?: boolean
  offset?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  placement: 'center',
  content: '',
  width: 'auto',
  showClose: true,
  showFooter: true,
  showCancel: true,
  confirmText: '确认',
  cancelText: '取消',
  closeOnClickOverlay: true,
  closeOnPressEscape: true,
  appendToBody: true,
  offset: 8
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'open': []
  'opened': []
  'close': []
  'closed': []
  'confirm': []
  'cancel': []
}>()

// 响应式数据
const visible = ref(props.modelValue)
const popupRef = ref<HTMLElement>()
const triggerElement = ref<HTMLElement>()

// 计算样式
const popupStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.width !== 'auto') {
    style.width = typeof props.width === 'number' ? `${props.width}px` : props.width
  }
  return style
})

// 监听显示状态
watch(() => props.modelValue, (newVal) => {
  visible.value = newVal
  if (newVal) {
    nextTick(() => {
      emit('opened')
    })
  } else {
    emit('closed')
  }
})

watch(visible, (newVal) => {
  emit('update:modelValue', newVal)
  if (newVal) {
    emit('open')
  } else {
    emit('close')
  }
})

// 方法
function show(triggerEl?: HTMLElement) {
  visible.value = true
  triggerElement.value = triggerEl
  if (triggerEl) {
    nextTick(updatePosition)
  }
}

function hide() {
  visible.value = false
  triggerElement.value = undefined
}

function handleConfirm() {
  emit('confirm')
  hide()
}

function handleCancel() {
  emit('cancel')
  hide()
}

function handleOverlayClick() {
  if (props.closeOnClickOverlay) {
    hide()
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.closeOnPressEscape && visible.value) {
    hide()
  }
}

// 更新位置（用于相对触发元素定位）
function updatePosition() {
  if (!popupRef.value || !triggerElement.value) return

  const popup = popupRef.value
  const trigger = triggerElement.value
  const triggerRect = trigger.getBoundingClientRect()
  const popupRect = popup.getBoundingClientRect()

  let top = 0
  let left = 0

  switch (props.placement) {
    case 'top':
      top = triggerRect.top - popupRect.height - props.offset
      left = triggerRect.left + (triggerRect.width - popupRect.width) / 2
      break
    case 'top-start':
      top = triggerRect.top - popupRect.height - props.offset
      left = triggerRect.left
      break
    case 'top-end':
      top = triggerRect.top - popupRect.height - props.offset
      left = triggerRect.right - popupRect.width
      break
    case 'bottom':
      top = triggerRect.bottom + props.offset
      left = triggerRect.left + (triggerRect.width - popupRect.width) / 2
      break
    case 'bottom-start':
      top = triggerRect.bottom + props.offset
      left = triggerRect.left
      break
    case 'bottom-end':
      top = triggerRect.bottom + props.offset
      left = triggerRect.right - popupRect.width
      break
    case 'left':
      top = triggerRect.top + (triggerRect.height - popupRect.height) / 2
      left = triggerRect.left - popupRect.width - props.offset
      break
    case 'right':
      top = triggerRect.top + (triggerRect.height - popupRect.height) / 2
      left = triggerRect.right + props.offset
      break
    default: // center
      top = window.innerHeight / 2 - popupRect.height / 2
      left = window.innerWidth / 2 - popupRect.width / 2
  }

  // 边界检查
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight

  if (left < 0) left = props.offset
  if (left + popupRect.width > viewportWidth) left = viewportWidth - popupRect.width - props.offset
  if (top < 0) top = props.offset
  if (top + popupRect.height > viewportHeight) top = viewportHeight - popupRect.height - props.offset

  popup.style.top = `${top}px`
  popup.style.left = `${left}px`
}

// 生命周期
onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', updatePosition)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', updatePosition)
})

// 暴露给父组件的方法
defineExpose({
  show,
  hide,
  updatePosition
})
</script>

<style scoped>
.popup-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.popup-box {
  position: absolute;
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  min-width: 200px;
  max-width: 90vw;
  max-height: 90vh;
  overflow: auto;
}

.popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #ebeef5;
}

.popup-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.popup-close {
  background: none;
  border: none;
  font-size: 20px;
  color: #909399;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.popup-close:hover {
  background-color: #f5f7fa;
  color: #409eff;
}

.popup-content {
  padding: 16px;
  color: #606266;
  line-height: 1.5;
}

.popup-footer {
  padding: 16px;
  border-top: 1px solid #ebeef5;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.popup-btn {
  padding: 8px 16px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: white;
  color: #606266;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
}

.popup-btn:hover {
  color: #409eff;
  border-color: #c6e2ff;
  background-color: #ecf5ff;
}

.popup-btn-confirm {
  background: #409eff;
  color: white;
  border-color: #409eff;
}

.popup-btn-confirm:hover {
  background: #66b1ff;
  border-color: #66b1ff;
  color: white;
}

/* 箭头样式（可选） */
.popup-box::before {
  content: '';
  position: absolute;
  width: 0;
  height: 0;
  border-style: solid;
}

.popup-top::before {
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border-width: 6px 6px 0 6px;
  border-color: white transparent transparent transparent;
}

.popup-bottom::before {
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  border-width: 0 6px 6px 6px;
  border-color: transparent transparent white transparent;
}

.popup-left::before {
  left: 100%;
  top: 50%;
  transform: translateY(-50%);
  border-width: 6px 0 6px 6px;
  border-color: transparent transparent transparent white;
}

.popup-right::before {
  right: 100%;
  top: 50%;
  transform: translateY(-50%);
  border-width: 6px 6px 6px 0;
  border-color: transparent white transparent transparent;
}
</style>
