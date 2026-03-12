<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
    <div class="max-w-md w-full">

      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="text-5xl mb-3">🛒</div>
        <h1 class="text-3xl font-bold text-gray-900">Mini Mart</h1>
        <p class="text-gray-500 mt-1">Create your account</p>
      </div>

      <!-- Card -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <form @submit.prevent="handleRegister" class="space-y-5">

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input v-model="form.name" type="text" placeholder="Your full name" required
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input v-model="form.email" type="email" placeholder="you@example.com" required
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input v-model="form.password" type="password" placeholder="Minimum 8 characters" required
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
            <input v-model="form.password_confirmation" type="password" placeholder="Repeat your password" required
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" />
          </div>

          <div v-if="error" class="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
            {{ error }}
          </div>

          <button type="submit" :disabled="loading"
            class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-3 rounded-xl transition">
            {{ loading ? 'Creating account...' : 'Create Account' }}
          </button>

        </form>

        <p class="text-center text-sm text-gray-500 mt-6">
          Already have an account?
          <router-link to="/login" class="text-blue-600 font-medium hover:underline">Sign in</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
// import { useToast } from 'vue-toastification'
import { useToast } from '../composables/useToast'
import api from '../utils/axios'

const router  = useRouter()
const auth    = useAuthStore()
const toast   = useToast()
const loading = ref(false)
const error   = ref('')

const form = reactive({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
})

async function handleRegister() {
  error.value   = ''
  loading.value = true
  try {
    const res = await api.post('/auth/register', form)
    // Laravel register returns: { success, data: { token, user } }
    auth.setAuth(res.data.data.token, res.data.data.user)
    toast.success('Welcome to Mini Mart! 🎉')
    router.push('/')
  } catch (err) {
    const errors = err.response?.data?.errors
    error.value = errors
      ? Object.values(errors).flat().join(' ')
      : (err.response?.data?.message || 'Registration failed.')
  } finally {
    loading.value = false
  }
}
</script>