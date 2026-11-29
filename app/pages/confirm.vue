<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-dark-bg">
    <div class="text-center animate-fade-in">
      <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center mx-auto mb-6 animate-pulse-slow">
        <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
      </div>
      <h2 class="text-xl font-semibold text-slate-700 dark:text-slate-200 mb-2">Mengonfirmasi akun...</h2>
      <p class="text-sm text-slate-400 dark:text-slate-500">Tunggu sebentar, kamu akan diarahkan.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })
useSeoMeta({
  title: 'Konfirmasi Akun - FuturePath',
  description: 'Mengonfirmasi akun FuturePath kamu. Tunggu sebentar, kamu akan diarahkan ke dashboard.',
  robots: 'noindex, nofollow',
})
const user = useSupabaseUser()
watch(user, (val) => { if (val) navigateTo('/dashboard') }, { immediate: true })
</script>
