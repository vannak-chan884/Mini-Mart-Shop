<template>
  <div>
    <Navbar />
    <div class="max-w-4xl mx-auto px-4 py-10">

      <div class="mb-8">
        <h1 class="text-2xl font-bold text-gray-900">My Orders</h1>
        <p class="text-gray-500 text-sm mt-1">Track all your purchases</p>
      </div>

      <!-- Loading skeleton -->
      <div v-if="loading" class="space-y-4">
        <div v-for="i in 4" :key="i" class="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
          <div class="flex justify-between mb-3">
            <div class="h-4 bg-gray-200 rounded w-32"></div>
            <div class="h-4 bg-gray-200 rounded w-20"></div>
          </div>
          <div class="h-3 bg-gray-200 rounded w-48 mb-2"></div>
          <div class="h-3 bg-gray-200 rounded w-24"></div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-else-if="!orders.length" class="text-center py-20">
        <div class="text-6xl mb-4">📦</div>
        <p class="text-lg font-semibold text-gray-900 mb-2">No orders yet</p>
        <p class="text-gray-500 mb-6">Start shopping to see your orders here</p>
        <router-link to="/products"
          class="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-2xl no-underline transition">
          Browse Products
        </router-link>
      </div>

      <!-- Orders list -->
      <div v-else class="space-y-4">
        <router-link
          v-for="order in orders" :key="order.id"
          :to="{ name: 'OrderDetail', params: { id: order.id } }"
          class="block bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition p-5 no-underline"
        >
          <!-- Top row: invoice + payment status badge -->
          <div class="flex items-start justify-between mb-2">
            <div>
              <p class="font-bold text-gray-900 text-sm">{{ order.invoice_no }}</p>
              <p class="text-xs text-gray-400 mt-0.5">{{ formatDate(order.created_at) }}</p>
            </div>
            <span :class="statusBadgeClass(order.status)" class="text-xs font-bold px-3 py-1 rounded-full">
              {{ statusLabel(order.status) }}
            </span>
          </div>

          <!-- Payment method + Delivery status pills -->
          <div class="flex items-center gap-2 mb-3 flex-wrap">
            <span :class="paymentBadgeClass(order.payment_method)" class="text-xs font-medium px-2 py-0.5 rounded-lg">
              {{ paymentLabel(order.payment_method) }}
            </span>
            <!-- Delivery badge — shown for ALL orders (cash + KHQR) -->
            <span :class="deliveryBadgeClass(order.delivery_status)" class="text-xs font-bold px-2 py-0.5 rounded-lg">
              {{ deliveryLabel(order.delivery_status) }}
            </span>
          </div>

          <!-- Items preview -->
          <div class="flex items-center gap-2 mb-3">
            <div class="flex -space-x-2">
              <div v-for="(item, i) in order.items?.slice(0, 3)" :key="i"
                class="w-8 h-8 bg-gray-100 rounded-lg border-2 border-white overflow-hidden flex-shrink-0">
                <img v-if="item.product?.image" :src="item.product.image" class="w-full h-full object-cover" />
                <div v-else class="w-full h-full flex items-center justify-center text-xs">🛍️</div>
              </div>
            </div>
            <p class="text-sm text-gray-500">
              {{ order.items?.length }} item{{ order.items?.length !== 1 ? 's' : '' }}
              <span v-if="order.items?.length > 3" class="text-gray-400">(+{{ order.items.length - 3 }} more)</span>
            </p>
          </div>

          <div class="flex items-center justify-between">
            <span class="text-lg font-bold text-gray-900">${{ Number(order.total_amount).toFixed(2) }}</span>
            <span class="text-sm text-blue-600 font-medium">View details →</span>
          </div>
        </router-link>
      </div>

      <!-- Pagination -->
      <div v-if="meta && meta.last_page > 1" class="flex items-center justify-center gap-2 mt-8">
        <button @click="loadPage(meta.current_page - 1)" :disabled="meta.current_page === 1"
          class="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 disabled:opacity-40 disabled:cursor-not-allowed hover:border-blue-400 transition">
          ← Prev
        </button>
        <span class="text-sm text-gray-500 px-2">Page {{ meta.current_page }} of {{ meta.last_page }}</span>
        <button @click="loadPage(meta.current_page + 1)" :disabled="meta.current_page === meta.last_page"
          class="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 disabled:opacity-40 disabled:cursor-not-allowed hover:border-blue-400 transition">
          Next →
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Navbar from '../components/layout/Navbar.vue'
import api from '../utils/axios'

const orders  = ref([])
const meta    = ref(null)
const loading = ref(true)

onMounted(() => loadPage(1))

async function loadPage(page) {
  loading.value = true
  try {
    const res = await api.get('/sales', { params: { page, per_page: 10 } })
    orders.value = res.data.data
    meta.value   = res.data.meta
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

function formatDate(dt) {
  return new Date(dt).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

// ── Payment status ─────────────────────────────────────────
function statusLabel(status) {
  if (status === 'pending')    return '🟡 Pending'
  if (status === 'delivering') return '🔵 Delivering'
  if (status === 'paid')       return '🟢 Paid'
  if (status === 'cancelled')  return '🔴 Cancelled'
  return status
}

function statusBadgeClass(status) {
  if (status === 'pending')    return 'bg-yellow-100 text-yellow-700'
  if (status === 'delivering') return 'bg-blue-100 text-blue-700'
  if (status === 'paid')       return 'bg-green-100 text-green-700'
  if (status === 'cancelled')  return 'bg-red-100 text-red-700'
  return 'bg-gray-100 text-gray-600'
}

// ── Payment method ─────────────────────────────────────────
function paymentLabel(method) {
  if (method === 'cash')     return '💵 Cash on Delivery'
  if (method === 'khqr')     return '🏦 KHQR'
  if (method === 'khqr_usd') return '🏦 KHQR USD'
  if (method === 'khqr_khr') return '🏦 KHQR KHR'
  return method
}

function paymentBadgeClass(method) {
  if (method === 'cash') return 'bg-orange-50 text-orange-600'
  return 'bg-blue-50 text-blue-600'
}

// ── Delivery status (ALL orders: cash + KHQR) ──────────────
function deliveryLabel(status) {
  if (status === 'delivering') return '🚚 Out for Delivery'
  if (status === 'delivered')  return '✅ Delivered'
  return '📦 Preparing'
}

function deliveryBadgeClass(status) {
  if (status === 'delivering') return 'bg-blue-50 text-blue-700'
  if (status === 'delivered')  return 'bg-green-50 text-green-700'
  return 'bg-gray-50 text-gray-500'
}
</script>