import { ref, computed } from 'vue'
export interface QuickReply {
  id: string | number
  text: string
  category?: string // 分类：greeting, farewell, common, custom...
  usageCount?: number // 使用次数统计
  createdAt?: Date // 创建时间
  isPinned?: boolean // 是否置顶
}

const quickReplies = ref<QuickReply[]>([
  {
    id: 1,
    text: '您好，有什么可以帮助您的吗？',
    category: 'greeting',
    usageCount: 0,
    isPinned: true,
  },
  {
    id: 2,
    text: '谢谢您的咨询！',
    category: 'farewell',
    usageCount: 0,
    isPinned: true,
  },
  {
    id: 3,
    text: '请稍等，我马上为您处理。',
    category: 'common',
    usageCount: 0,
    isPinned: true,
  },
  {
    id: 4,
    text: '祝您生活愉快！',
    category: 'farewell',
    usageCount: 0,
    isPinned: true,
  },
])

const categories = [
  { value: 'greeting', label: '问候语' },
  { value: 'farewell', label: '结束语' },
  { value: 'common', label: '常用语' },
  { value: 'business', label: '业务相关' },
  { value: 'custom', label: '自定义' },
]
export const useQuickReplies = () => {
  // 添加新回复
  const addQuickReply = (text: string, category = 'custom') => {
    const newReply: QuickReply = {
      id: Date.now(),
      text,
      category,
      usageCount: 0,
      createdAt: new Date(),
      isPinned: false,
    }
    quickReplies.value.push(newReply)
  }

  // 使用回复（增加计数）
  const useReply = (id: string | number) => {
    const reply = quickReplies.value.find((r) => r.id === id)
    if (reply) {
      reply.usageCount = (reply.usageCount || 0) + 1
    }
  }

  // 按使用频率排序
  const sortedByUsage = computed(() =>
    [...quickReplies.value].sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0)),
  )

  // 按分类筛选
  const repliesByCategory = computed(() => {
    const result: Record<string, QuickReply[]> = {}
    quickReplies.value.forEach((reply) => {
      const category = reply.category || 'custom'
      if (!result[category]) result[category] = []
      result[category].push(reply)
    })
    return result
  })

  const addCategory = (value: string, label: string) => {
    if (!categories.find((c) => c.value === value)) {
      categories.push({ value, label })
    }
  }
  const deleteCategory = (value: string) => {
    categories.splice(
      categories.findIndex((c) => c.value === value),
      1,
    )
  }

  return {
    quickReplies,
    addQuickReply,
    useReply,
    sortedByUsage,
    repliesByCategory,
    categories,
    addCategory,
    deleteCategory,
  }
}
