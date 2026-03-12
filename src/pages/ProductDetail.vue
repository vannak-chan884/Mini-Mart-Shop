<template>
  <div>
    <Navbar />

    <div class="max-w-5xl mx-auto px-4 py-8">

      <!-- Back button -->
      <button @click="$router.back()" class="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 mb-6 transition">
        ← Back
      </button>

      <!-- Loading -->
      <div v-if="loading" class="grid md:grid-cols-2 gap-10 animate-pulse">
        <div class="aspect-square bg-gray-200 rounded-2xl"></div>
        <div class="space-y-4 py-4">
          <div class="h-4 bg-gray-200 rounded w-1/3"></div>
          <div class="h-8 bg-gray-200 rounded"></div>
          <div class="h-8 bg-gray-200 rounded w-1/2"></div>
          <div class="h-24 bg-gray-200 rounded mt-4"></div>
        </div>
      </div>

      <!-- Product -->
      <div v-else-if="product" class="grid md:grid-cols-2 gap-10">

        <!-- Image -->
        <div class="aspect-square bg-gray-50 rounded-2xl overflow-hidden border border-gray-100">
          <img
            v-if="product.image"
            :src="product.image"
            :alt="product.name"
            class="w-full h-full object-cover"
          />
          <div v-else class="w-full h-full flex items-center justify-center text-8xl">
            🛍️
          </div>
        </div>

        <!-- Info -->
        <div class="py-2">
          <!-- Category -->
          <p class="text-sm text-blue-500 font-medium mb-2">
            {{ product.category?.name || 'Uncategorized' }}
          </p>

          <!-- Name -->
          <h1 class="text-2xl font-bold text-gray-900 mb-3">{{ product.name }}</h1>

          <!-- Price -->
          <div class="text-3xl font-bold text-gray-900 mb-4">
            ${{ Number(product.sell_price).toFixed(2) }}
          </div>

          <!-- Stock status -->
          <div class="mb-6">
            <span v-if="product.stock <= 0" class="bg-red-100 text-red-600 text-sm font-semibold px-3 py-1.5 rounded-full">
              ❌ Out of Stock
            </span>
            <span v-else-if="product.is_low_stock" class="bg-orange-100 text-orange-600 text-sm font-semibold px-3 py-1.5 rounded-full">
              ⚠️ Only {{ product.stock }} left!
            </span>
            <span v-else class="bg-green-100 text-green-600 text-sm font-semibold px-3 py-1.5 rounded-full">
              ✅ In Stock ({{ product.stock }} available)
            </span>
          </div>

          <!-- Barcode -->
          <p class="text-sm text-gray-400 mb-6">Barcode: {{ product.barcode }}</p>

          <!-- Quantity selector -->
          <div v-if="product.stock > 0" class="flex items-center gap-4 mb-6">
            <div class="flex items-center border border-gray-200 rounded-xl overflow-hidden">
              <button
                @click="qty > 1 ? qty-- : null"
                class="px-4 py-3 text-gray-600 hover:bg-gray-50 transition font-bold"
              >−</button>
              <span class="px-4 py-3 text-sm font-semibold min-w-[40px] text-center">{{ qty }}</span>
              <button
                @click="qty < product.stock ? qty++ : null"
                class="px-4 py-3 text-gray-600 hover:bg-gray-50 transition font-bold"
              >+</button>
            </div>
            <span class="text-sm text-gray-500">Max: {{ product.stock }}</span>
          </div>

          <!-- Add to cart button -->
          <button
            @click="addToCart"
            :disabled="product.stock <= 0"
            class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:cursor-not-allowed text-white disabled:text-gray-400 font-bold py-4 rounded-2xl transition text-lg"
          >
            {{ product.stock <= 0 ? 'Out of Stock' : '🛒 Add to Cart' }}
          </button>

          <!-- View cart button -->
          <router-link
            to="/cart"
            class="block text-center mt-3 text-sm text-blue-600 font-medium hover:underline no-underline"
          >
            View Cart ({{ cartStore.count }} items)
          </router-link>
        </div>
      </div>

      <!-- Not found -->
      <div v-else class="text-center py-20">
        <div class="text-6xl mb-4">😕</div>
        <h3 class="text-lg font-semibold text-gray-700">Product not found</h3>
        <router-link to="/products" class="mt-4 inline-block text-blue-600 font-medium no-underline hover:underline">
          Back to Products
        </router-link>
      </div>

    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from '../components/layout/Navbar.vue'
import Footer from '../components/layout/Footer.vue'
import { useCartStore } from '../stores/cart'
import { useToast } from 'vue-toastification'
import api from '../utils/axios'

const route     = useRoute()
const cartStore = useCartStore()
const toast     = useToast()

const product = ref(null)
const loading = ref(true)
const qty     = ref(1)

async function fetchProduct() {
  try {
    const res = await api.get(`/products/${route.params.id}`)
    product.value = res.data.data
  } catch (e) {
    product.value = null
  } finally {
    loading.value = false
  }
}

function addToCart() {
  for (let i = 0; i < qty.value; i++) {
    cartStore.addItem(product.value)
  }
  toast.success(`${product.value.name} × ${qty.value} added to cart! 🛒`)
}

onMounted(fetchProduct)
</script>