// Replacement for the Nuxt 2 `new Vue()` event bus ($on, $off, $once, $emit)
export function createEventBus() {
  const handlers = new Map()
  const bus = {
    $on(event, handler) {
      if (!handlers.has(event)) handlers.set(event, new Set())
      handlers.get(event).add(handler)
      return bus
    },
    $off(event, handler) {
      if (!event) {
        handlers.clear()
      } else if (!handler) {
        handlers.delete(event)
      } else {
        handlers.get(event)?.delete(handler)
      }
      return bus
    },
    $once(event, handler) {
      const wrapped = (...args) => {
        bus.$off(event, wrapped)
        handler(...args)
      }
      return bus.$on(event, wrapped)
    },
    $emit(event, ...args) {
      const set = handlers.get(event)
      if (set) {
        for (const handler of [...set]) handler(...args)
      }
      return bus
    }
  }
  return bus
}

export const eventBus = createEventBus()
