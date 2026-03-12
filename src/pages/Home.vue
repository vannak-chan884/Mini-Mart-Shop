<template>
  <div>
    <Navbar />

    <!-- Hero -->
    <section class="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-16 px-4">
      <div class="max-w-6xl mx-auto text-center">
        <h1 class="text-4xl md:text-5xl font-bold mb-4">
          Fresh Groceries<br/>Delivered Fast 🚀
        </h1>
        <p class="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
          Shop the best products from Mini Mart. Pay with cash or KHQR — fast and easy.
        </p>
        <router-link
          to="/products"
          class="inline-block bg-white text-blue-700 font-bold px-8 py-3 rounded-2xl hover:bg-blue-50 transition no-underline text-lg"
        >
          Shop Now →
        </router-link>
      </div>
    </section>

    <!-- Categories -->
    <section class="max-w-6xl mx-auto px-4 py-10">
      <h2 class="text-xl font-bold text-gray-900 mb-5">Shop by Category</h2>
      <div class="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        <router-link
          to="/products"
          class="flex-shrink-0 bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-2xl no-underline hover:bg-blue-700 transition"
        >
          All Products
        </router-link>
        <router-link
          v-for="cat in categories"
          :key="cat.id"
          :to="`/products?category_id=${cat.id}`"
          class="flex-shrink-0 bg-white border border-gray-200 text-gray-700 text-sm font-medium px-5 py-2.5 rounded-2xl no-underline hover:border-blue-400 hover:text-blue-600 transition"
        >
          {{ cat.name }}
        </router-link>
      </div>
    </section>

    <!-- Featured Products -->
    <section class="max-w-6xl mx-auto px-4 pb-16">
      <div class="flex items-center justify-between mb-5">
        <h2 class="text-xl font-bold text-gray-900">Featured Products</h2>
        <router-link to="/products" class="text-sm text-blue-600 font-medium hover:underline no-underline">
          View all →
        </router-link>
      </div>

      <!-- Loading skeleton -->
      <div v-if="loading" class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div v-for="n in 8" :key="n" class="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
          <div class="aspect-square bg-gray-200"></div>
          <div class="p-4 space-y-2">
            <div class="h-3 bg-gray-200 rounded w-1/2"></div>
            <div class="h-4 bg-gray-200 rounded"></div>
            <div class="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </div>
      </div>

      <!-- Products grid -->
      <div v-else class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ProductCard
          v-for="product in products"
          :key="product.id"
          :product="product"
        />
      </div>

      <!-- Empty -->
      <div v-if="!loading && products.length === 0" class="text-center py-16">
        <div class="text-5xl mb-3">🛍️</div>
        <p class="text-gray-500">No products available yet.</p>
      </div>
    </section>

    <!-- Footer -->
    <Footer />
      
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Navbar from '../components/layout/Navbar.vue'
import Footer from '../components/layout/Footer.vue'
import ProductCard from '../components/product/ProductCard.vue'
import api from '../utils/axios'

const products   = ref([])
const categories = ref([])
const loading    = ref(true)

onMounted(async () => {
  try {
    const [prodRes, catRes] = await Promise.all([
      api.get('/products', { params: { per_page: 8 } }),
      api.get('/categories'),
    ])
    products.value   = prodRes.data.data
    categories.value = catRes.data.data
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
})
</script>