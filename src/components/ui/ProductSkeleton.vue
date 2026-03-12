<template>
  <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
    <div
      v-for="i in count"
      :key="i"
      class="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse"
    >
      <!-- Image placeholder -->
      <div class="bg-gray-200 w-full aspect-square"></div>

      <!-- Content -->
      <div class="p-3 space-y-2">
        <div class="h-3 bg-gray-200 rounded w-3/4"></div>
        <div class="h-3 bg-gray-200 rounded w-1/2"></div>
        <div class="flex items-center justify-between mt-3">
          <div class="h-5 bg-gray-200 rounded w-16"></div>
          <div class="h-8 bg-gray-200 rounded-xl w-8"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  count: { type: Number, default: 8 }
})
</script>