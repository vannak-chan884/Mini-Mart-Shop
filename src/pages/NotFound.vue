<template>
  <div class="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 text-center">

    <div class="text-8xl mb-6 select-none">🛒</div>
    <h1 class="text-7xl font-black text-gray-200 mb-2 leading-none">404</h1>
    <h2 class="text-2xl font-bold text-gray-900 mb-3">Page Not Found</h2>
    <p class="text-gray-500 max-w-sm mb-10 leading-relaxed">
      Oops! The page you're looking for doesn't exist or has been moved.
    </p>

    <div class="flex flex-col sm:flex-row gap-3">
      <router-link to="/"
        class="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3.5 rounded-2xl no-underline transition">
        🏠 Back to Home
      </router-link>
      <router-link to="/products"
        class="bg-white border border-gray-200 hover:border-blue-400 text-gray-700 font-bold px-8 py-3.5 rounded-2xl no-underline transition">
        🛍️ Browse Products
      </router-link>
    </div>

    <p class="text-sm text-gray-400 mt-10">
      If you think this is a mistake, please contact us.
    </p>
  </div>
</template>