<template>
  <div>
    <Navbar />

    <div class="max-w-5xl mx-auto px-4 py-10">

      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-gray-900">Shopping Cart</h1>
        <p class="text-gray-500 text-sm mt-1">
          {{ cart.count }} {{ cart.count === 1 ? 'item' : 'items' }} in your cart
        </p>
      </div>

      <!-- Empty state -->
      <div v-if="cart.isEmpty" class="text-center py-24">
        <div class="text-7xl mb-5">🛍️</div>
        <h2 class="text-2xl font-bold text-gray-700 mb-3">Your cart is empty</h2>
        <p class="text-gray-500 mb-8">Looks like you haven't added anything yet.</p>
        <router-link
          to="/products"
          class="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3.5 rounded-2xl no-underline transition text-lg"
        >
          Browse Products →
        </router-link>
      </div>

      <!-- Cart content -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">

        <!-- Items list -->
        <div class="lg:col-span-2 space-y-4">

          <!-- Item card -->
          <div
            v-for="item in cart.items"
            :key="item.id"
            class="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex gap-4"
          >
            <!-- Image -->
            <router-link :to="`/products/${item.id}`" class="flex-shrink-0">
              <div class="w-24 h-24 bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
                <img v-if="item.image" :src="item.image" :alt="item.name" class="w-full h-full object-cover" />
                <div v-else class="w-full h-full flex items-center justify-center text-3xl">🛍️</div>
              </div>
            </router-link>

            <!-- Info -->
            <div class="flex-1 min-w-0">
              <p class="text-xs text-blue-500 font-medium mb-0.5">
                {{ item.category?.name || 'Uncategorized' }}
              </p>
              <router-link :to="`/products/${item.id}`" class="no-underline">
                <h3 class="font-semibold text-gray-900 hover:text-blue-600 transition mb-1">
                  {{ item.name }}
                </h3>
              </router-link>
              <p class="text-sm text-gray-500 mb-3">
                ${{ Number(item.sell_price).toFixed(2) }} each
              </p>

              <!-- Qty controls -->
              <div class="flex items-center gap-3">
                <div class="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                  <button
                    @click="cart.updateQty(item.id, item.qty - 1)"
                    class="px-3 py-2 text-gray-600 hover:bg-gray-50 transition font-bold text-lg"
                  >−</button>
                  <span class="px-4 py-2 text-sm font-semibold min-w-[40px] text-center">
                    {{ item.qty }}
                  </span>
                  <button
                    @click="cart.updateQty(item.id, item.qty + 1)"
                    :disabled="item.qty >= item.stock"
                    class="px-3 py-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition font-bold text-lg"
                  >+</button>
                </div>
                <span class="text-xs text-gray-400">Max: {{ item.stock }}</span>

                <!-- Remove -->
                <button @click="removeItem(item.id)" class="ml-auto text-sm text-gray-400 hover:text-red-500 transition flex items-center gap-1">🗑️ Remove</button>
              </div>
            </div>

            <!-- Subtotal -->
            <div class="flex-shrink-0 text-right">
              <p class="text-lg font-bold text-gray-900">
                ${{ (item.qty * Number(item.sell_price)).toFixed(2) }}
              </p>
            </div>
          </div>

          <!-- Clear cart -->
          <div class="text-right">
            <button
              @click="confirmClear"
              class="text-sm text-gray-400 hover:text-red-500 transition"
            >
              🗑️ Clear entire cart
            </button>
          </div>
        </div>

        <!-- Order summary -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-24">
            <h2 class="text-lg font-bold text-gray-900 mb-5">Order Summary</h2>

            <!-- Items breakdown -->
            <div class="space-y-2 mb-4">
              <div
                v-for="item in cart.items"
                :key="item.id"
                class="flex justify-between text-sm text-gray-600"
              >
                <span class="truncate max-w-[160px]">{{ item.name }} × {{ item.qty }}</span>
                <span class="font-medium flex-shrink-0">
                  ${{ (item.qty * Number(item.sell_price)).toFixed(2) }}
                </span>
              </div>
            </div>

            <div class="border-t border-gray-100 pt-4 mb-6">
              <div class="flex justify-between items-center">
                <span class="font-semibold text-gray-900">Total</span>
                <span class="text-2xl font-bold text-gray-900">
                  ${{ cart.total.toFixed(2) }}
                </span>
              </div>
            </div>

            <!-- Checkout -->
            <router-link
              to="/checkout"
              class="block w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl text-center no-underline transition text-lg"
            >
              Checkout →
            </router-link>

            <!-- Continue shopping -->
            <router-link
              to="/products"
              class="block text-center mt-3 text-sm text-blue-600 hover:underline no-underline"
            >
              ← Continue Shopping
            </router-link>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { useCartStore } from '../stores/cart'
// import { useToast } from 'vue-toastification'
import { useToast } from '../composables/useToast'
import Navbar from '../components/layout/Navbar.vue'

const cart  = useCartStore()
const toast = useToast()

function confirmClear() {
  if (confirm('Clear your entire cart?')) {
    cart.clearCart()
    toast.success('Cart cleared.')
  }
}

function removeItem(id) {
  cart.removeItem(id)
  toast.info('Item removed from cart.')
}
</script>