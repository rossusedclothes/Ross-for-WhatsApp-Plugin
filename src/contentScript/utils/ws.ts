import { reactive } from 'vue'

type MessageHandler = (data: any) => void

class WebSocketService {
  private ws: WebSocket | null = null
  private listeners: Map<string, Set<MessageHandler>> = reactive(new Map())
  private url = ''
  private reconnectAttempts = 0
  private reconnecting = false
  private heartbeatTimer: any = null
  private reconnectTimer: any = null
  private HEARTBEAT_INTERVAL = 10000 // 10s 发送一次心跳
  private RECONNECT_BASE_DELAY = 1000 // 初始重连间隔 1s
  private MAX_RECONNECT_DELAY = 30000 // 最大重连间隔 30s

  connect(url: string) {
    this.url = url

    // 避免重复连接
    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)
    ) {
      console.log('⚠️ WebSocket 已连接或正在连接')
      return
    }

    console.log('🔌 尝试连接 WebSocket...', url)
    this.ws = new WebSocket(url)

    this.ws.onopen = () => {
      console.log('✅ WebSocket 已连接')
      this.reconnectAttempts = 0
      this.reconnecting = false
      this.startHeartbeat()
    }

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        const handlers = this.listeners.get(data.type)
        if (handlers) handlers.forEach((fn) => fn(data))
      } catch (err) {
        console.error('消息解析错误', err)
      }
    }

    this.ws.onerror = (err) => {
      console.error('⚠️ WebSocket 错误:', err)
      this.scheduleReconnect()
    }

    this.ws.onclose = (e) => {
      console.warn(`❌ WebSocket 断开: ${e.code} (${e.reason || '无原因'})`)
      this.stopHeartbeat()
      this.scheduleReconnect()
    }
  }

  /** 计划重连（指数退避） */
  private scheduleReconnect() {
    if (this.reconnecting) return
    this.reconnecting = true

    const delay = Math.min(
      this.RECONNECT_BASE_DELAY * Math.pow(2, this.reconnectAttempts),
      this.MAX_RECONNECT_DELAY,
    )

    console.log(`🔁 ${delay / 1000}s 后重连 (第 ${this.reconnectAttempts + 1} 次)`)
    clearTimeout(this.reconnectTimer)
    this.reconnectTimer = setTimeout(() => {
      this.reconnectAttempts++
      this.reconnecting = false
      this.connect(this.url)
    }, delay)
  }

  /** 心跳机制 */
  private startHeartbeat() {
    this.stopHeartbeat()
    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }))
      }
    }, this.HEARTBEAT_INTERVAL)
  }

  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  send(type: string, payload: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, ...payload }))
    } else {
      console.warn('📡 WebSocket 未连接，发送失败')
    }
  }

  on(type: string, handler: MessageHandler) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set())
    this.listeners.get(type)!.add(handler)
  }

  off(type: string, handler: MessageHandler) {
    this.listeners.get(type)?.delete(handler)
  }
}

export const ws = new WebSocketService()
