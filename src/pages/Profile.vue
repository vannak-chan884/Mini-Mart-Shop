<template>
  <div>
    <Navbar />

    <div class="min-h-screen bg-gray-50">
      <div class="max-w-2xl mx-auto px-4 py-10">

        <!-- Header -->
        <div class="mb-8">
          <h1 class="text-2xl font-bold text-gray-900">My Profile</h1>
          <p class="text-gray-500 text-sm mt-1">Manage your account information</p>
        </div>

        <!-- Loading state -->
        <div v-if="loading" class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6 animate-pulse">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 bg-gray-200 rounded-full"></div>
            <div class="space-y-2 flex-1">
              <div class="h-5 bg-gray-200 rounded w-32"></div>
              <div class="h-4 bg-gray-200 rounded w-48"></div>
            </div>
          </div>
        </div>

        <!-- Profile Card -->
        <div v-else class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div class="flex items-center gap-4 mb-6">
            <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-2xl font-bold text-blue-600">
              {{ initials }}
            </div>
            <div>
              <h2 class="text-xl font-semibold text-gray-900">{{ user?.name || '—' }}</h2>
              <p class="text-gray-500 text-sm">{{ user?.email || '—' }}</p>
              <span class="inline-block mt-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium capitalize">
                {{ user?.role || 'customer' }}
              </span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4 text-sm">
            <div class="bg-gray-50 rounded-xl p-4">
              <p class="text-gray-500 mb-1">Full Name</p>
              <p class="font-medium text-gray-900">{{ user?.name || '—' }}</p>
            </div>
            <div class="bg-gray-50 rounded-xl p-4">
              <p class="text-gray-500 mb-1">Email</p>
              <p class="font-medium text-gray-900 text-xs break-all">{{ user?.email || '—' }}</p>
            </div>
          </div>
        </div>

        <!-- Change Password -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-5">Change Password</h3>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
              <input v-model="pwForm.current_password" type="password" placeholder="Enter current password"
                class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input v-model="pwForm.password" type="password" placeholder="Minimum 8 characters"
                class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input v-model="pwForm.password_confirmation" type="password" placeholder="Repeat new password"
                class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
            </div>
            <div v-if="pwError" class="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
              {{ pwError }}
            </div>
            <button @click="handleChangePassword" :disabled="pwLoading"
              class="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold px-6 py-3 rounded-xl transition">
              {{ pwLoading ? 'Updating...' : 'Update Password' }}
            </button>
          </div>
        </div>

        <!-- Sign Out -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-2">Sign Out</h3>
          <p class="text-gray-500 text-sm mb-4">You will be signed out of your account.</p>
          <button @click="handleLogout"
            class="bg-red-50 hover:bg-red-100 text-red-600 font-semibold px-6 py-3 rounded-xl transition">
            🚪 Sign Out
          </button>
        </div>

        <!-- Delete Account -->
        <div class="bg-white rounded-2xl shadow-sm border border-red-200 p-6">
          <h3 class="text-lg font-semibold text-red-600 mb-2">⚠️ Delete Account</h3>
          <p class="text-gray-500 text-sm mb-4">
            Permanently delete your account and all data. This action <strong>cannot be undone</strong>.
          </p>

          <div v-if="!showDeleteConfirm">
            <button @click="showDeleteConfirm = true"
              class="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded-xl transition">
              🗑️ Delete My Account
            </button>
          </div>

          <div v-else class="space-y-3">
            <p class="text-sm font-medium text-red-600">Enter your password to confirm:</p>
            <input v-model="deletePassword" type="password" placeholder="Your password"
              class="w-full px-4 py-3 border border-red-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-400 transition" />
            <div v-if="deleteError" class="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
              {{ deleteError }}
            </div>
            <div class="flex gap-3">
              <button @click="handleDeleteAccount" :disabled="deleteLoading"
                class="bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-semibold px-6 py-3 rounded-xl transition">
                {{ deleteLoading ? 'Deleting...' : 'Confirm Delete' }}
              </button>
              <button @click="showDeleteConfirm = false; deletePassword = ''; deleteError = ''"
                class="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-6 py-3 rounded-xl transition">
                Cancel
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToast } from 'vue-toastification'
import Navbar from '../components/layout/Navbar.vue'
import Footer from '../components/layout/Footer.vue'
import api from '../utils/axios'

const router    = useRouter()
const authStore = useAuthStore()
const toast     = useToast()

const loading = ref(true)
const user    = ref(null)

const initials = computed(() => {
  if (!user.value?.name) return '?'
  return user.value.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
})

onMounted(async () => {
  // Show from store immediately while fetching
  if (authStore.user) {
    user.value    = authStore.user
    loading.value = false
  }
  // Always refresh from API
  try {
    const res  = await api.get('/auth/me')
    // /auth/me may return { data: {...} } or just { id, name, ... }
    const data = res.data.data ?? res.data
    user.value = data
    authStore.user = data
    localStorage.setItem('user', JSON.stringify(data))
  } catch (e) {
    console.error('Failed to load profile:', e)
  } finally {
    loading.value = false
  }
})

// ── Change Password ───────────────────────────────────────────────
const pwLoading = ref(false)
const pwError   = ref('')
const pwForm    = reactive({
  current_password: '',
  password: '',
  password_confirmation: '',
})

async function handleChangePassword() {
  pwError.value = ''
  if (!pwForm.current_password || !pwForm.password || !pwForm.password_confirmation) {
    pwError.value = 'Please fill in all fields.'
    return
  }
  if (pwForm.password !== pwForm.password_confirmation) {
    pwError.value = 'New passwords do not match.'
    return
  }
  pwLoading.value = true
  try {
    await api.put('/auth/password', pwForm)
    toast.success('Password updated! Please login again.')
    authStore.logout()
    router.push('/login')
  } catch (err) {
    const errors = err.response?.data?.errors
    pwError.value = errors
      ? Object.values(errors).flat().join(' ')
      : (err.response?.data?.message || 'Failed to update password.')
  } finally {
    pwLoading.value = false
  }
}

// ── Logout ────────────────────────────────────────────────────────
function handleLogout() {
  authStore.logout()
  toast.success('Signed out successfully.')
  router.push('/')
}

// ── Delete Account ────────────────────────────────────────────────
const showDeleteConfirm = ref(false)
const deletePassword    = ref('')
const deleteLoading     = ref(false)
const deleteError       = ref('')

async function handleDeleteAccount() {
  deleteError.value = ''
  if (!deletePassword.value) {
    deleteError.value = 'Please enter your password to confirm.'
    return
  }
  deleteLoading.value = true
  try {
    await api.delete('/auth/account', {
      data: { password: deletePassword.value }
    })
    authStore.logout()
    toast.success('Your account has been deleted.')
    router.push('/')
  } catch (err) {
    deleteError.value = err.response?.data?.message || 'Incorrect password or failed to delete.'
  } finally {
    deleteLoading.value = false
  }
}
</script>