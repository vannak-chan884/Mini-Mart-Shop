<template>
  <Teleport to="body">
    <div class="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none no-print" style="max-width: 360px; width: calc(100vw - 2rem);">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="flex items-start gap-3 px-4 py-3 rounded-2xl shadow-lg pointer-events-auto cursor-pointer select-none"
          :class="toastClass(toast.type)"
          @click="remove(toast.id)"
        >
          <span class="text-lg flex-shrink-0 mt-0.5">{{ toastIcon(toast.type) }}</span>
          <p class="text-sm font-medium leading-snug">{{ toast.message }}</p>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { useToast } from '../../composables/useToast'

const { toasts, remove } = useToast()

function toastClass(type) {
  if (type === 'success') return 'bg-green-600 text-white'
  if (type === 'error')   return 'bg-red-600 text-white'
  if (type === 'warn')    return 'bg-amber-500 text-white'
  return 'bg-gray-900 text-white' // info
}

function toastIcon(type) {
  if (type === 'success') return '✅'
  if (type === 'error')   return '❌'
  if (type === 'warn')    return '⚠️'
  return 'ℹ️'
}
</script>

<style scoped>
.toast-enter-active  { transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
.toast-leave-active  { transition: all 0.2s ease; }
.toast-enter-from    { opacity: 0; transform: translateX(60px) scale(0.9); }
.toast-leave-to      { opacity: 0; transform: translateX(60px) scale(0.9); }
.toast-move          { transition: transform 0.3s ease; }
</style>