// TODO: convert this to ESM
// Simple emitter for handling commands
self.emitter = new (class {
  constructor() {
    this.map = {}
  }
  on(type, fn) {
    (this.map[type] ||= []).push(fn)
  }
  emit(type, payload) {
    (this.map[type] || []).forEach(fn => fn(payload))
  }
})()
