// eventBus.js
const eventBus = {
  events: {},
  on(event, callback) {
    ;(this.events[event] || (this.events[event] = [])).push(callback)
  },
  off(event, callback) {
    if (!this.events[event]) return
    this.events[event] = this.events[event].filter((cb) => cb !== callback)
  },
  emit(event, data) {
    if (!this.events[event]) return
    this.events[event].forEach((cb) => cb(data))
  },
}

export default eventBus
