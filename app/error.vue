<template>
  <div class="min-h-screen bg-slate-50 dark:bg-[#191919] flex items-center justify-center p-4">
    <div class="max-w-md w-full text-center space-y-6">
      <div class="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center mx-auto shadow-lg shadow-red-500/20 mb-6">
        <svg class="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      
      <h1 class="text-4xl font-bold text-slate-900 dark:text-white">
        Oops! {{ error?.statusCode || 'Error' }}
      </h1>
      
      <p class="text-slate-600 dark:text-slate-400">
        {{ errorMessage }}
      </p>

      <div class="pt-6">
        <button 
          @click="handleError" 
          class="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-sky-500 to-blue-600 shadow-lg shadow-sky-500/25 hover:shadow-xl hover:shadow-sky-500/30 hover:from-sky-600 hover:to-blue-700 active:scale-[0.98] transition-all duration-300"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          Kembali ke Beranda
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps({
  error: Object as () => NuxtError
})

const errorMessage = computed(() => {
  if (props.error?.statusCode === 404) {
    return 'Sepertinya Anda tersesat di jalur karir yang salah. Halaman yang Anda tuju tidak ditemukan.'
  }
  return 'Waduh, terjadi kesalahan sistem. Mari kembali ke dashboard dan coba lagi.'
})

const handleError = () => clearError({ redirect: '/' })
</script>
