<template>
  <div>
    <Navbar />

    <div class="max-w-lg mx-auto px-4 py-16 text-center">

      <!-- Success animation -->
      <div class="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-5xl mx-auto mb-6">
        ✅
      </div>

      <h1 class="text-3xl font-bold text-gray-900 mb-3">Order Placed!</h1>
      <p class="text-gray-500 mb-2">Thank you for your order 🎉</p>
      <p class="text-sm text-gray-400 mb-8">Order #{{ orderId }}</p>

      <!-- Order details -->
      <div v-if="sale" class="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-left mb-8">
        <h2 class="text-lg font-bold text-gray-900 mb-4">Order Details</h2>

        <div class="space-y-3 mb-4">
          <div v-for="item in sale.items" :key="item.id" class="flex justify-between text-sm">
            <span class="text-gray-700">{{ item.product?.name }} × {{ item.quantity }}</span>
            <span class="font-medium">${{ (item.quantity * item.price).toFixed(2) }}</span>
          </div>
        </div>

        <div class="border-t border-gray-100 pt-4 space-y-2">
          <div class="flex justify-between text-sm">
            <span class="text-gray-500">Payment Method</span>
            <span class="font-medium capitalize">
              {{ sale.payment_method === 'cash' ? '💵 Cash' : '🏦 KHQR' }}
            </span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-gray-500">Status</span>
            <span class="font-medium text-green-600">✅ Confirmed</span>
          </div>
          <div class="flex justify-between font-bold text-base pt-2 border-t border-gray-100">
            <span>Total</span>
            <span>${{ Number(sale.total_amount).toFixed(2) }}</span>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div v-else-if="loading" class="bg-white rounded-2xl border border-gray-100 p-8 mb-8 animate-pulse">
        <div class="space-y-3">
          <div class="h-4 bg-gray-200 rounded"></div>
          <div class="h-4 bg-gray-200 rounded w-3/4"></div>
          <div class="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-col sm:flex-row gap-3 justify-center">
        <router-link
          to="/orders"
          class="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3.5 rounded-2xl no-underline transition"
        >
          📦 View My Orders
        </router-link>
        <router-link
          to="/products"
          class="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-8 py-3.5 rounded-2xl no-underline transition"
        >
          Continue Shopping
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from '../components/layout/Navbar.vue'
import api from '../utils/axios'

const route   = useRoute()
const sale    = ref(null)
const loading = ref(true)
const orderId = computed(() => route.params.id)

onMounted(async () => {
  try {
    const res = await api.get(`/sales/${orderId.value}`)
    sale.value = res.data.data
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})
</script>