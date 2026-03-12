<template>
  <div>
    <Navbar />

    <div class="max-w-6xl mx-auto px-4 py-8">

      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">Products</h1>
          <p class="text-sm text-gray-500 mt-0.5">{{ meta.total || 0 }} products found</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="flex flex-wrap gap-3 mb-6">

        <!-- Search -->
        <div class="relative flex-1 min-w-[200px]">
          <input
            v-model="search"
            @input="onSearchInput"
            type="text"
            placeholder="Search products..."
            class="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          <span class="absolute left-3 top-3 text-gray-400 text-sm">🔍</span>
        </div>

        <!-- Category filter -->
        <select
          v-model="categoryId"
          @change="fetchProducts(1)"
          class="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white transition"
        >
          <option value="">All Categories</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">
            {{ cat.name }}
          </option>
        </select>

        <!-- Clear filters -->
        <button
          v-if="search || categoryId"
          @click="clearFilters"
          class="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-500 hover:bg-gray-50 transition"
        >
          ✕ Clear
        </button>
      </div>

      <!-- Category pills -->
      <div class="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        <button
          @click="categoryId = ''; fetchProducts(1)"
          :class="[
            'flex-shrink-0 text-sm font-medium px-4 py-2 rounded-2xl transition',
            !categoryId ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-400'
          ]"
        >
          All
        </button>
        <button
          v-for="cat in categories"
          :key="cat.id"
          @click="categoryId = cat.id; fetchProducts(1)"
          :class="[
            'flex-shrink-0 text-sm font-medium px-4 py-2 rounded-2xl transition',
            categoryId == cat.id ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-400'
          ]"
        >
          {{ cat.name }}
        </button>
      </div>

      <!-- Loading skeleton -->
      <div v-if="loading" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <div v-for="n in 12" :key="n" class="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
          <div class="aspect-square bg-gray-200"></div>
          <div class="p-4 space-y-2">
            <div class="h-3 bg-gray-200 rounded w-1/2"></div>
            <div class="h-4 bg-gray-200 rounded"></div>
            <div class="h-8 bg-gray-200 rounded mt-3"></div>
          </div>
        </div>
      </div>

      <!-- Products grid -->
      <div v-else-if="products.length > 0" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <ProductCard
          v-for="product in products"
          :key="product.id"
          :product="product"
        />
      </div>

      <!-- Empty state -->
      <div v-else class="text-center py-20">
        <div class="text-6xl mb-4">🔍</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">No products found</h3>
        <p class="text-gray-500 text-sm mb-6">Try a different search or category</p>
        <button @click="clearFilters" class="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition">
          Clear Filters
        </button>
      </div>

      <!-- Pagination -->
      <div v-if="meta.last_page > 1" class="flex justify-center items-center gap-2 mt-10">
        <button
          @click="fetchProducts(meta.current_page - 1)"
          :disabled="meta.current_page === 1"
          class="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium disabled:opacity-40 hover:bg-gray-50 transition"
        >
          ← Prev
        </button>

        <template v-for="page in meta.last_page" :key="page">
          <button
            v-if="page === 1 || page === meta.last_page || Math.abs(page - meta.current_page) <= 1"
            @click="fetchProducts(page)"
            :class="[
              'w-10 h-10 rounded-xl text-sm font-medium transition',
              page === meta.current_page
                ? 'bg-blue-600 text-white'
                : 'border border-gray-200 hover:bg-gray-50 text-gray-700'
            ]"
          >
            {{ page }}
          </button>
          <span v-else-if="Math.abs(page - meta.current_page) === 2" class="text-gray-400">...</span>
        </template>

        <button
          @click="fetchProducts(meta.current_page + 1)"
          :disabled="meta.current_page === meta.last_page"
          class="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium disabled:opacity-40 hover:bg-gray-50 transition"
        >
          Next →
        </button>
      </div>

    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Navbar from '../components/layout/Navbar.vue'
import Footer from '../components/layout/Footer.vue'   // ← ADD THIS
import ProductCard from '../components/product/ProductCard.vue'
import ProductSkeleton from '../components/ui/ProductSkeleton.vue'
import api from '../utils/axios'

const route  = useRoute()
const router = useRouter()

const products   = ref([])
const categories = ref([])
const loading    = ref(true)
const search     = ref(route.query.search || '')
const categoryId = ref(route.query.category_id || '')
const meta       = ref({ total: 0, per_page: 12, current_page: 1, last_page: 1 })

let debounceTimer = null

async function fetchProducts(page = 1) {
  loading.value = true
  try {
    const params = { page, per_page: 12 }
    if (search.value)     params.search      = search.value
    if (categoryId.value) params.category_id = categoryId.value

    const res    = await api.get('/products', { params })
    products.value = res.data.data
    meta.value     = res.data.meta
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

async function fetchCategories() {
  const res = await api.get('/categories')
  categories.value = res.data.data
}

function onSearchInput() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => fetchProducts(1), 300)
}

function clearFilters() {
  search.value     = ''
  categoryId.value = ''
  fetchProducts(1)
}

// Watch for URL query changes (from navbar search)
watch(() => route.query.search, val => {
  if (val !== undefined) {
    search.value = val
    fetchProducts(1)
  }
})

watch(() => route.query.category_id, val => {
  if (val !== undefined) {
    categoryId.value = val
    fetchProducts(1)
  }
})

onMounted(async () => {
  await fetchCategories()
  await fetchProducts(1)
})
</script>