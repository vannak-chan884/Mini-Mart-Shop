<template>
  <nav class="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm no-print">
    <div class="max-w-6xl mx-auto px-4">

      <!-- Main row -->
      <div class="flex items-center justify-between h-16 gap-3">

        <!-- Logo -->
        <router-link to="/" class="flex items-center gap-2 font-bold text-gray-900 no-underline flex-shrink-0">
          <span class="text-2xl">🛒</span>
          <span class="hidden sm:block text-lg">Mini Mart</span>
        </router-link>

        <!-- Search bar — desktop -->
        <div class="hidden md:flex flex-1 max-w-md">
          <div class="relative w-full">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">🔍</span>
            <input
              v-model="searchQuery"
              @input="onSearch"
              @keydown.enter="goSearch"
              type="text"
              placeholder="Search products..."
              class="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm
                     focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
        </div>

        <!-- Right actions -->
        <div class="flex items-center gap-1 sm:gap-2">

          <!-- Mobile search toggle -->
          <button
            @click="showMobileSearch = !showMobileSearch"
            class="md:hidden p-2 text-gray-500 hover:text-blue-600 transition rounded-xl hover:bg-gray-50"
            aria-label="Search"
          >
            🔍
          </button>

          <!-- Cart -->
          <button
            @click="cartOpen = true"
            class="relative p-2 text-gray-600 hover:text-blue-600 transition rounded-xl hover:bg-gray-50"
            aria-label="Cart"
          >
            <span class="text-xl">🛒</span>
            <span
              v-if="cart.count > 0"
              class="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold
                     min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1"
            >
              {{ cart.count > 99 ? '99+' : cart.count }}
            </span>
          </button>

          <!-- Logged in — avatar dropdown -->
          <div v-if="auth.isLoggedIn" class="relative" ref="dropdownRef">
            <button
              @click="showMenu = !showMenu"
              class="flex items-center gap-1.5 p-1.5 rounded-xl hover:bg-gray-50 transition"
            >
              <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-600 flex-shrink-0">
                {{ initials }}
              </div>
              <span class="hidden sm:block text-sm font-medium text-gray-700 max-w-[80px] truncate">
                {{ auth.user?.name?.split(' ')[0] }}
              </span>
              <span class="text-[10px] text-gray-400">▼</span>
            </button>

            <!-- Dropdown menu -->
            <Transition name="dropdown">
              <div
                v-if="showMenu"
                class="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50"
              >
                <!-- User info header -->
                <div class="px-4 py-2 border-b border-gray-50 mb-1">
                  <p class="text-sm font-semibold text-gray-900 truncate">{{ auth.user?.name }}</p>
                  <p class="text-xs text-gray-400 truncate">{{ auth.user?.email }}</p>
                </div>

                <router-link to="/profile" @click="showMenu = false"
                  class="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 no-underline transition">
                  👤 My Profile
                </router-link>
                <router-link to="/orders" @click="showMenu = false"
                  class="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 no-underline transition">
                  📦 My Orders
                </router-link>

                <div class="border-t border-gray-100 my-1"></div>

                <button @click="handleLogout"
                  class="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition">
                  🚪 Sign Out
                </button>
              </div>
            </Transition>
          </div>

          <!-- Not logged in -->
          <div v-else class="flex items-center gap-1.5">
            <router-link to="/login"
              class="hidden sm:block text-sm font-medium text-gray-600 hover:text-blue-600 no-underline px-3 py-2 rounded-xl hover:bg-gray-50 transition">
              Sign In
            </router-link>
            <router-link to="/register"
              class="text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl no-underline transition">
              Register
            </router-link>
          </div>

        </div>
      </div>

      <!-- Mobile search bar (toggled) -->
      <Transition name="slide-down">
        <div v-if="showMobileSearch" class="md:hidden pb-3">
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">🔍</span>
            <input
              v-model="searchQuery"
              @input="onSearch"
              @keydown.enter="goSearch"
              type="text"
              placeholder="Search products..."
              autofocus
              class="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm
                     focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>
        </div>
      </Transition>

    </div>
  </nav>

  <!-- Cart Drawer -->
  <CartDrawer :open="cartOpen" @close="cartOpen = false" />
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { useCartStore } from '../../stores/cart'
// import { useToast } from 'vue-toastification'
import { useToast } from '../../composables/useToast'
import CartDrawer from '../cart/CartDrawer.vue'

const router = useRouter()
const auth   = useAuthStore()
const cart   = useCartStore()
const toast  = useToast()

const showMenu        = ref(false)
const showMobileSearch = ref(false)
const cartOpen        = ref(false)
const searchQuery     = ref('')
const dropdownRef     = ref(null)
let   debounceTimer   = null

const initials = computed(() => {
  if (!auth.user?.name) return '?'
  return auth.user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
})

function onSearch() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(goSearch, 400)
}

function goSearch() {
  if (searchQuery.value.trim()) {
    router.push({ name: 'Products', query: { search: searchQuery.value.trim() } })
    showMobileSearch.value = false
  }
}

function handleLogout() {
  auth.logout()
  showMenu.value = false
  toast.success('Signed out successfully.')
  router.push('/')
}

function handleClickOutside(e) {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    showMenu.value = false
  }
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>

<style scoped>
/* Dropdown slide-down */
.dropdown-enter-active,
.dropdown-leave-active { transition: all 0.15s ease; }
.dropdown-enter-from   { opacity: 0; transform: translateY(-6px); }
.dropdown-leave-to     { opacity: 0; transform: translateY(-6px); }

/* Mobile search reveal */
.slide-down-enter-active,
.slide-down-leave-active { transition: all 0.2s ease; }
.slide-down-enter-from   { opacity: 0; transform: translateY(-8px); }
.slide-down-leave-to     { opacity: 0; transform: translateY(-8px); }
</style>