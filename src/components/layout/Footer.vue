<template>
  <footer class="bg-gray-900 text-gray-300 mt-16 no-print">
    <div class="max-w-6xl mx-auto px-4 py-12">

      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 mb-10">

        <!-- Brand -->
        <div>
          <div class="flex items-center gap-2 mb-3">
            <span class="text-2xl">🏪</span>
            <span class="text-white font-bold text-lg">Sreynoy Mart</span>
          </div>
          <p class="text-sm text-gray-400 leading-relaxed">
            Your trusted neighbourhood shop in Phnom Penh. Fresh products, fast checkout, easy KHQR payment.
          </p>
        </div>

        <!-- Links -->
        <div>
          <p class="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</p>
          <ul class="space-y-2.5">
            <li><router-link to="/products" class="text-sm text-gray-400 hover:text-white transition no-underline">🛍️ All Products</router-link></li>
            <li><router-link to="/cart"     class="text-sm text-gray-400 hover:text-white transition no-underline">🛒 My Cart</router-link></li>
            <li><router-link to="/orders"   class="text-sm text-gray-400 hover:text-white transition no-underline">📦 My Orders</router-link></li>
            <li><router-link to="/profile"  class="text-sm text-gray-400 hover:text-white transition no-underline">👤 My Profile</router-link></li>
          </ul>
        </div>

        <!-- Payment -->
        <div>
          <p class="text-white font-semibold mb-4 text-sm uppercase tracking-wider">We Accept</p>
          <div class="flex flex-wrap gap-2">
            <span class="bg-gray-800 border border-gray-700 text-xs font-semibold text-gray-200 px-3 py-1.5 rounded-lg">🏦 KHQR Bakong</span>
            <span class="bg-gray-800 border border-gray-700 text-xs font-semibold text-gray-200 px-3 py-1.5 rounded-lg">🏧 ABA Bank</span>
            <span class="bg-gray-800 border border-gray-700 text-xs font-semibold text-gray-200 px-3 py-1.5 rounded-lg">🏛️ ACLEDA</span>
            <span class="bg-gray-800 border border-gray-700 text-xs font-semibold text-gray-200 px-3 py-1.5 rounded-lg">💵 Cash (USD/KHR)</span>
          </div>
          <p class="text-xs text-gray-500 mt-4">Regulated by National Bank of Cambodia 🇰🇭</p>
        </div>
      </div>

      <div class="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
        <p>© {{ year }} Sreynoy Mart. All rights reserved.</p>
        <p>Built with ❤️ in Phnom Penh, Cambodia 🇰🇭</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
const year = new Date().getFullYear()
</script>