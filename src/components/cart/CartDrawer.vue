<template>
  <!-- Backdrop -->
  <Transition name="fade">
    <div
      v-if="open"
      @click="$emit('close')"
      class="fixed inset-0 bg-black/40 z-40"
    />
  </Transition>

  <!-- Drawer -->
  <Transition name="slide">
    <div
      v-if="open"
      class="fixed top-0 right-0 h-full w-full max-w-sm bg-white shadow-2xl z-50 flex flex-col"
    >
      <!-- Header -->
      <div class="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div class="flex items-center gap-2">
          <span class="text-xl">🛒</span>
          <h2 class="text-lg font-bold text-gray-900">Your Cart</h2>
          <span
            v-if="cart.count > 0"
            class="bg-blue-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center"
          >
            {{ cart.count }}
          </span>
        </div>
        <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600 text-2xl leading-none">
          ×
        </button>
      </div>

      <!-- Empty state -->
      <div v-if="cart.isEmpty" class="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div class="text-6xl mb-4">🛍️</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Your cart is empty</h3>
        <p class="text-gray-500 text-sm mb-6">Add some products to get started!</p>
        <button
          @click="$emit('close'); $router.push('/products')"
          class="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition"
        >
          Browse Products
        </button>
      </div>

      <!-- Cart items -->
      <div v-else class="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <div
          v-for="item in cart.items"
          :key="item.id"
          class="flex gap-3 bg-gray-50 rounded-2xl p-3"
        >
          <!-- Image -->
          <div class="w-16 h-16 bg-white rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
            <img v-if="item.image" :src="item.image" :alt="item.name" class="w-full h-full object-cover" />
            <div v-else class="w-full h-full flex items-center justify-center text-2xl">🛍️</div>
          </div>

          <!-- Info -->
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold text-gray-900 truncate">{{ item.name }}</p>
            <p class="text-xs text-gray-500 mb-2">${{ Number(item.sell_price).toFixed(2) }} each</p>

            <!-- Qty controls -->
            <div class="flex items-center gap-2">
              <button
                @click="cart.updateQty(item.id, item.qty - 1)"
                class="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition font-bold"
              >−</button>
              <span class="text-sm font-semibold min-w-[20px] text-center">{{ item.qty }}</span>
              <button
                @click="cart.updateQty(item.id, item.qty + 1)"
                :disabled="item.qty >= item.stock"
                class="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition font-bold"
              >+</button>
            </div>
          </div>

          <!-- Subtotal + remove -->
          <div class="flex flex-col items-end justify-between flex-shrink-0">
            <button
              @click="cart.removeItem(item.id)"
              class="text-gray-300 hover:text-red-400 transition text-lg leading-none"
            >🗑️</button>
            <span class="text-sm font-bold text-gray-900">
              ${{ (item.qty * Number(item.sell_price)).toFixed(2) }}
            </span>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div v-if="!cart.isEmpty" class="px-5 py-4 border-t border-gray-100 space-y-3">
        <!-- Clear cart -->
        <button
          @click="cart.clearCart()"
          class="w-full text-sm text-gray-400 hover:text-red-400 transition text-center"
        >
          🗑️ Clear cart
        </button>

        <!-- Total -->
        <div class="flex items-center justify-between">
          <span class="text-gray-600 font-medium">Total</span>
          <span class="text-xl font-bold text-gray-900">${{ cart.total.toFixed(2) }}</span>
        </div>

        <!-- Checkout button -->
        <router-link
          to="/checkout"
          @click="$emit('close')"
          class="block w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-2xl text-center no-underline transition"
        >
          Proceed to Checkout →
        </router-link>

        <!-- View full cart -->
        <router-link
          to="/cart"
          @click="$emit('close')"
          class="block w-full text-center text-sm text-blue-600 hover:underline no-underline"
        >
          View full cart
        </router-link>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { useCartStore } from '../../stores/cart'

defineProps({ open: Boolean })
defineEmits(['close'])

const cart = useCartStore()
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.slide-enter-active, .slide-leave-active { transition: transform 0.3s ease; }
.slide-enter-from, .slide-leave-to { transform: translateX(100%); }
</style>