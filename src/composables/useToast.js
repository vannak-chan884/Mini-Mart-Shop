// src/composables/useToast.js
// Simple lightweight toast — no external library needed.
// Usage: const toast = useToast()
//        toast.success('Added to cart!')
//        toast.error('Something went wrong')
//        toast.info('Please log in first')

import { reactive } from 'vue'

const toasts = reactive([])
let nextId = 0

export function useToast() {
  function add(message, type = 'success', duration = 3000) {
    const id = ++nextId
    toasts.push({ id, message, type })
    setTimeout(() => remove(id), duration)
  }

  function remove(id) {
    const i = toasts.findIndex(t => t.id === id)
    if (i !== -1) toasts.splice(i, 1)
  }

  return {
    success: (msg, dur) => add(msg, 'success', dur),
    error:   (msg, dur) => add(msg, 'error',   dur),
    info:    (msg, dur) => add(msg, 'info',     dur),
    warn:    (msg, dur) => add(msg, 'warn',     dur),
    remove,
    toasts,
  }
}