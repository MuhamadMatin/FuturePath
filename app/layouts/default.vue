<template>
  <div class="min-h-screen bg-slate-50 dark:bg-dark-bg">
    <Navbar />
    <main><slot /></main>
    <footer class="border-t border-slate-200 dark:border-dark-border bg-white/80 dark:bg-dark-bg/80 backdrop-blur-sm">
      <div class="max-w-7xl mx-auto px-6 py-12">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div class="flex items-center gap-2 mb-4">
              <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
              </div>
              <span class="text-lg font-bold text-slate-900 dark:text-white">FuturePath</span>
            </div>
            <p class="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">Platform bimbingan konseling karir cerdas untuk siswa SMA & SMK Indonesia.</p>
          </div>
          <div>
            <h4 class="font-semibold text-slate-900 dark:text-white mb-3">Platform</h4>
            <ul class="space-y-2">
              <li><NuxtLink to="/" class="text-sm text-slate-500 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400 transition-colors">Beranda</NuxtLink></li>
              <li><NuxtLink to="/login" class="text-sm text-slate-500 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400 transition-colors">Masuk</NuxtLink></li>
            </ul>
          </div>
          <div>
            <h4 class="font-semibold text-slate-900 dark:text-white mb-3">Informasi</h4>
            <ul class="space-y-2"><li class="text-sm text-slate-500 dark:text-slate-400">Dibuat untuk masa depanmu 🚀</li></ul>
          </div>
        </div>
        <div class="mt-10 pt-6 border-t border-slate-100 dark:border-dark-border text-center">
          <p class="text-xs text-slate-400 dark:text-slate-500">&copy; {{ new Date().getFullYear() }} FuturePath. Hak Cipta Dilindungi.</p>
        </div>
      </div>
    </footer>
  </div>
</template>
