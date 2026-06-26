<template>
  <nav class="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60 dark:bg-dark-bg/80 dark:border-dark-border/60">
    <div class="max-w-7xl mx-auto px-4 sm:px-6">
      <div class="flex items-center justify-between h-16">
        <NuxtLink to="/" class="flex items-center gap-2.5 group">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/20 group-hover:shadow-sky-500/30 transition-shadow duration-300">
            <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <span class="text-xl font-bold text-slate-900 dark:text-white">Future<UiGradientText>Path</UiGradientText></span>
        </NuxtLink>

        <div class="hidden md:flex items-center gap-4">
          <UiThemeToggle />
          <UiBaseButton variant="primary" to="/login" class="!py-2.5 !px-5 text-sm">
            Masuk
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </UiBaseButton>
        </div>

        <div class="md:hidden flex items-center gap-2">
          <UiThemeToggle />
            <button class="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-hover transition-colors" @click="mobileMenuOpen = !mobileMenuOpen" aria-label="Toggle menu">
              <svg v-if="!mobileMenuOpen" class="w-6 h-6 text-slate-600 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
              <svg v-else class="w-6 h-6 text-slate-600 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>
      </div>
    </div>

    <Transition enter-active-class="transition duration-200 ease-out" enter-from-class="opacity-0 -translate-y-2" enter-to-class="opacity-100 translate-y-0" leave-active-class="transition duration-150 ease-in" leave-from-class="opacity-100 translate-y-0" leave-to-class="opacity-0 -translate-y-2">
      <div v-if="mobileMenuOpen" class="md:hidden border-t border-slate-100 bg-white/95 backdrop-blur-md dark:bg-dark-bg/95 dark:border-dark-border">
        <div class="p-4 space-y-3">
          <NuxtLink to="/" class="block py-2 px-3 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-dark-hover" @click="mobileMenuOpen = false">Beranda</NuxtLink>
          <UiBaseButton variant="primary" to="/login" class="w-full text-sm" @click="mobileMenuOpen = false">Masuk</UiBaseButton>
        </div>
      </div>
    </Transition>
  </nav>
</template>

<script setup lang="ts">
const mobileMenuOpen = ref(false)
</script>
