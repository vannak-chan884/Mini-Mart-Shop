<template>
  <div>
    <Navbar />

    <div class="max-w-5xl mx-auto px-4 py-10">

      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-gray-900">Checkout</h1>
        <p class="text-gray-500 text-sm mt-1">Complete your order</p>
      </div>

      <!-- Empty cart guard -->
      <div v-if="cart.isEmpty" class="text-center py-20">
        <div class="text-6xl mb-4">🛒</div>
        <p class="text-gray-500 mb-4">Your cart is empty.</p>
        <router-link to="/products" class="text-blue-600 font-medium no-underline hover:underline">
          Browse Products →
        </router-link>
      </div>

      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">

        <!-- Left — Payment method -->
        <div class="lg:col-span-2 space-y-6">

          <!-- Customer info -->
          <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 class="text-lg font-bold text-gray-900 mb-4">Customer Info</h2>
            <div class="grid grid-cols-2 gap-4 text-sm">
              <div class="bg-gray-50 rounded-xl p-4">
                <p class="text-gray-500 mb-1">Name</p>
                <p class="font-semibold text-gray-900">{{ auth.user?.name }}</p>
              </div>
              <div class="bg-gray-50 rounded-xl p-4">
                <p class="text-gray-500 mb-1">Email</p>
                <p class="font-semibold text-gray-900 text-xs break-all">{{ auth.user?.email }}</p>
              </div>
            </div>
          </div>

          <!-- Payment method selector -->
          <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 class="text-lg font-bold text-gray-900 mb-4">Payment Method</h2>

            <div class="grid grid-cols-2 gap-4">
              <!-- Cash -->
              <button
                @click="paymentMethod = 'cash'"
                :class="[
                  'flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition',
                  paymentMethod === 'cash'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                ]"
              >
                <span class="text-4xl">💵</span>
                <div class="text-center">
                  <p class="font-semibold text-gray-900">Cash</p>
                  <p class="text-xs text-gray-500">Pay on delivery</p>
                </div>
                <div :class="['w-5 h-5 rounded-full border-2 flex items-center justify-center',
                  paymentMethod === 'cash' ? 'border-blue-500 bg-blue-500' : 'border-gray-300']">
                  <div v-if="paymentMethod === 'cash'" class="w-2 h-2 rounded-full bg-white"></div>
                </div>
              </button>

              <!-- KHQR -->
              <button
                @click="paymentMethod = 'khqr'"
                :class="[
                  'flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition',
                  paymentMethod === 'khqr'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                ]"
              >
                <span class="text-4xl">🏦</span>
                <div class="text-center">
                  <p class="font-semibold text-gray-900">KHQR</p>
                  <p class="text-xs text-gray-500">Scan QR to pay</p>
                </div>
                <div :class="['w-5 h-5 rounded-full border-2 flex items-center justify-center',
                  paymentMethod === 'khqr' ? 'border-blue-500 bg-blue-500' : 'border-gray-300']">
                  <div v-if="paymentMethod === 'khqr'" class="w-2 h-2 rounded-full bg-white"></div>
                </div>
              </button>
            </div>
          </div>

          <!-- KHQR QR code panel -->
          <div v-if="paymentMethod === 'khqr' && qrData" class="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
            <h2 class="text-lg font-bold text-gray-900 mb-2">Scan to Pay</h2>
            <p class="text-gray-500 text-sm mb-6">Open your banking app and scan the QR code</p>

            <!-- QR image -->
            <!-- QR images — USD + KHR -->
            <div class="flex gap-4 justify-center mb-4">
            <div class="text-center">
                <img :src="qrData.usd.qr_image" alt="KHQR USD" class="w-44 h-44 rounded-xl border border-gray-200" />
                <p class="text-sm font-bold mt-2 text-green-600">{{ qrData.usd.label }}</p>
            </div>
            <div class="text-center">
                <img :src="qrData.khr.qr_image" alt="KHQR KHR" class="w-44 h-44 rounded-xl border border-gray-200" />
                <p class="text-sm font-bold mt-2 text-blue-600">{{ qrData.khr.label }}</p>
            </div>
            </div>

            <p class="text-sm text-gray-500 mb-6">{{ qrData.merchant_name }}</p>

            <!-- Status -->
            <div v-if="paymentStatus === 'pending'" class="flex items-center justify-center gap-2 text-orange-500 mb-4">
              <svg class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              <span class="text-sm font-medium">Waiting for payment...</span>
            </div>

            <div v-if="paymentStatus === 'paid'" class="flex items-center justify-center gap-2 text-green-500 mb-4">
              <span>✅</span>
              <span class="text-sm font-medium">Payment confirmed!</span>
            </div>

            <div v-if="paymentStatus === 'failed'" class="text-red-500 text-sm mb-4">
              ❌ Payment failed or expired. Please try again.
            </div>

            <!-- Timer -->
            <p v-if="paymentStatus === 'pending'" class="text-xs text-gray-400">
              Expires in {{ countdown }}s
            </p>
          </div>

          <!-- Notes -->
          <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 class="text-lg font-bold text-gray-900 mb-3">Order Notes <span class="text-gray-400 font-normal text-sm">(optional)</span></h2>
            <textarea
              v-model="notes"
              placeholder="Any special instructions..."
              rows="3"
              class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
            ></textarea>
          </div>
        </div>

        <!-- Right — Order summary -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-24">
            <h2 class="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>

            <div class="space-y-3 mb-4">
              <div v-for="item in cart.items" :key="item.id" class="flex gap-3">
                <div class="w-12 h-12 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0">
                  <img v-if="item.image" :src="item.image" :alt="item.name" class="w-full h-full object-cover" />
                  <div v-else class="w-full h-full flex items-center justify-center text-lg">🛍️</div>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-gray-900 truncate">{{ item.name }}</p>
                  <p class="text-xs text-gray-500">× {{ item.qty }}</p>
                </div>
                <p class="text-sm font-semibold flex-shrink-0">
                  ${{ (item.qty * Number(item.sell_price)).toFixed(2) }}
                </p>
              </div>
            </div>

            <div class="border-t border-gray-100 pt-4 mb-6">
              <div class="flex justify-between items-center">
                <span class="font-semibold text-gray-900">Total</span>
                <span class="text-2xl font-bold text-gray-900">${{ cart.total.toFixed(2) }}</span>
              </div>
            </div>

            <!-- Error -->
            <div v-if="error" class="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">
              {{ error }}
            </div>

            <!-- Place order button -->
            <button
              @click="placeOrder"
              :disabled="loading || paymentStatus === 'pending'"
              class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white disabled:text-gray-400 font-bold py-4 rounded-2xl transition text-lg"
            >
              <span v-if="loading" class="flex items-center justify-center gap-2">
                <svg class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Processing...
              </span>
              <span v-else-if="paymentMethod === 'khqr' && !qrData">Generate QR Code</span>
              <span v-else-if="paymentMethod === 'khqr' && qrData">✅ Confirm Order</span>
              <span v-else>Place Order 💵</span>
            </button>

            <router-link to="/cart" class="block text-center mt-3 text-sm text-gray-500 hover:text-blue-600 no-underline">
              ← Back to Cart
            </router-link>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import Navbar from '../components/layout/Navbar.vue'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'
// import { useToast } from 'vue-toastification'
import { useToast } from '../composables/useToast'
import api from '../utils/axios'

const router = useRouter()
const cart   = useCartStore()
const auth   = useAuthStore()
const toast  = useToast()

const paymentMethod = ref('cash')
const notes         = ref('')
const loading       = ref(false)
const error         = ref('')
const qrData        = ref(null)
const paymentStatus = ref('') // pending | paid | failed
const countdown     = ref(120)
const saleId        = ref(null)

let pollTimer      = null
let countdownTimer = null

// Build cart items payload
function getItems() {
  return cart.items.map(i => ({
    product_id: i.id,
    quantity:   i.qty,
    price:      parseFloat(i.sell_price),
  }))
}

async function placeOrder() {
  error.value = ''

  // KHQR — first call generates QR, second call confirms
  if (paymentMethod.value === 'khqr') {
    if (!qrData.value) {
      await generateKhqr()
    } else {
      await confirmKhqr()
    }
    return
  }

  // Cash
  await placeCashOrder()
}

async function placeCashOrder() {
  loading.value = true
  try {
    const res = await api.post('/sales', {
        payment_method: 'cash',
        paid_amount:    cart.total,   // ✅ add this
        notes:          notes.value,
        items:          getItems(),
    })
    const sale = res.data.data
    cart.clearCart()
    toast.success('Order placed successfully! 🎉')
    // router.push({ name: 'OrderSuccess', params: { id: sale.id } })
    router.push({ name: 'OrderDetail', params: { id: res.data.data.id } })
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to place order.'
    toast.error(error.value) 
  } finally {
    loading.value = false
  }
}

async function generateKhqr() {
  loading.value = true
  try {
    const res = await api.post('/checkout/khqr', {
      amount: cart.total,
    })
    qrData.value = res.data.data          // has .usd and .khr
    paymentStatus.value = 'pending'
    startPolling()
    startCountdown()
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to generate QR code.'
    toast.error(error.value) 
  } finally {
    loading.value = false
  }
}

async function confirmKhqr() {
  if (paymentStatus.value !== 'paid') {
    error.value = 'Please wait for payment confirmation before proceeding.'
    return
  }
  cart.clearCart()
  toast.success('Payment confirmed! 🎉')
  router.push({ name: 'OrderSuccess', params: { id: saleId.value } })
}

function startPolling() {
  pollTimer = setInterval(async () => {
    try {
      // Try USD first, then KHR
      for (const currency of ['usd', 'khr']) {
        const res = await api.post('/checkout/khqr/verify', {
          md5:      qrData.value[currency].md5,
          currency: currency,
        })
        if (res.data.data?.paid) {
          paymentStatus.value = 'paid'
          stopPolling()
          const saleRes = await api.post('/sales', {
            payment_method: 'khqr',
            paid_amount:    cart.total,
            notes:          notes.value,
            items:          getItems(),
          })
          toast.success('Payment confirmed! 🎉')
          cart.clearCart()
          // router.push({ name: 'OrderSuccess', params: { id: saleRes.data.data.id } })
          router.push({ name: 'OrderDetail', params: { id: saleRes.data.data.id } })
          return
        }
      }
    } catch {}
  }, 3000)
}

function startCountdown() {
  countdown.value = 120
  countdownTimer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      stopPolling()
      paymentStatus.value = 'failed'
    }
  }, 1000)
}

function stopPolling() {
  clearInterval(pollTimer)
  clearInterval(countdownTimer)
}

onUnmounted(stopPolling)
</script>