<template>
  <!-- Toast notifications (global) -->
  <ToastContainer />

  <!-- Page with fade transition -->
  <router-view v-slot="{ Component, route }">
    <Transition name="page-fade" mode="out-in">
      <component :is="Component" :key="route.path" />
    </Transition>
  </router-view>
</template>

<script setup>
import ToastContainer from './components/ui/ToastContainer.vue'
</script>

<style>
/* ── Page fade transition ─────────────────────── */
.page-fade-enter-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.page-fade-leave-active { transition: opacity 0.15s ease, transform 0.15s ease; }
.page-fade-enter-from   { opacity: 0; transform: translateY(6px); }
.page-fade-leave-to     { opacity: 0; transform: translateY(-4px); }

/* ── Global print rule ────────────────────────── */
@media print {
  nav, header, footer, .no-print { display: none !important; }
  body { background: #fff !important; }
}

/* ── Global base ──────────────────────────────── */
* { box-sizing: border-box; }

body {
  background: #F9FAFB;
  color: #111827;
  font-family: 'Inter', 'Segoe UI', sans-serif;
  -webkit-font-smoothing: antialiased;
}

a { text-decoration: none; }

::-webkit-scrollbar       { width: 6px; }
::-webkit-scrollbar-track { background: #F3F4F6; }
::-webkit-scrollbar-thumb { background: #D1D5DB; border-radius: 99px; }
::-webkit-scrollbar-thumb:hover { background: #9CA3AF; }
</style>