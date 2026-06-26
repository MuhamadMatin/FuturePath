<template>
  <div class="min-h-screen bg-slate-50 dark:bg-dark-bg flex">
    <DashboardSidebar :is-open="sidebarOpen" @close="sidebarOpen = false" />
    <div class="flex-1 flex flex-col min-h-screen lg:ml-64">
      <header class="lg:hidden sticky top-0 z-30 bg-white/80 dark:bg-dark-bg/80 backdrop-blur-md border-b border-slate-200/80 dark:border-dark-border/80">
        <div class="flex items-center justify-between h-16 px-4 sm:px-6">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
              <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </div>
            <span class="font-bold text-slate-900 dark:text-white">Future<UiGradientText>Path</UiGradientText></span>
          </div>
          <button class="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-hover transition-colors" @click="sidebarOpen = true" aria-label="Buka menu">
            <svg class="w-6 h-6 text-slate-600 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
        </div>
      </header>
      <main class="flex-1 p-4 sm:p-6 lg:p-8"><slot /></main>
    </div>
  </div>
</template>

<script setup lang="ts">
const sidebarOpen = ref(false)
</script>
