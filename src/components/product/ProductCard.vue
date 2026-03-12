<template>
  <div class="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden group">

    <!-- Image -->
    <router-link :to="`/products/${product.id}`" class="block">
      <div class="relative aspect-square bg-gray-50 overflow-hidden">
        <img
          v-if="product.image"
          :src="product.image"
          :alt="product.name"
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          @error="imgError = true"
        />
        <div v-else class="w-full h-full flex items-center justify-center text-5xl">
          🛍️
        </div>

        <!-- Low stock badge -->
        <span
          v-if="isLowStock && !isOutOfStock"
          class="absolute top-2 left-2 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full"
        >
          Only {{ product.stock }} left!
        </span>

        <!-- Out of stock badge -->
        <span
          v-if="isOutOfStock"
          class="absolute inset-0 bg-black/40 flex items-center justify-center"
        >
          <span class="bg-white text-gray-700 text-sm font-bold px-3 py-1 rounded-full">
            Out of Stock
          </span>
        </span>
      </div>
    </router-link>

    <!-- Info -->
    <div class="p-4">
      <!-- Category -->
      <p class="text-xs text-blue-500 font-medium mb-1">
        {{ product.category?.name || 'Uncategorized' }}
      </p>

      <!-- Name -->
      <router-link :to="`/products/${product.id}`" class="no-underline">
        <h3 class="text-sm font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 transition">
          {{ product.name }}
        </h3>
      </router-link>

      <!-- Price + Add to cart -->
      <div class="flex items-center justify-between mt-3">
        <span class="text-lg font-bold text-gray-900">
          ${{ Number(product.sell_price).toFixed(2) }}
        </span>

        <button
          @click="addToCart"
          :disabled="isOutOfStock"
          class="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white disabled:text-gray-400 text-sm font-semibold px-3 py-2 rounded-xl transition"
        >
          <span>+</span>
          <span>Add</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useCartStore } from '../../stores/cart'
import { useToast } from 'vue-toastification'

const props = defineProps({
  product: { type: Object, required: true }
})

const cart  = useCartStore()
const toast = useToast()
const imgError = ref(false)

const isOutOfStock = computed(() => props.product.stock <= 0)
const isLowStock   = computed(() => {
  const alert = props.product.low_stock_alert ?? 5
  return props.product.stock <= alert && props.product.stock > 0
})

function addToCart() {
  cart.addItem(props.product)
  toast.success(`${props.product.name} added to cart! 🛒`)
}
</script>