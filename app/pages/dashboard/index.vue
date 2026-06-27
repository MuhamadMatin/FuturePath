<template>
  <div class="space-y-8 animate-fade-in">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-1">{{ greeting }} 👋</h1>
      <p class="text-slate-500 dark:text-slate-400">Apa yang ingin kamu pelajari hari ini?</p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <UiGlassCard v-for="stat in stats" :key="stat.label" class="p-5">
        <div class="flex items-center gap-3">
          <div :class="['w-10 h-10 rounded-xl flex items-center justify-center', stat.bg]">
            <component :is="stat.icon" :class="['w-5 h-5', stat.iconColor]" />
          </div>
          <div>
            <p class="text-2xl font-bold text-slate-900 dark:text-white">{{ stat.value }}</p>
            <p class="text-xs text-slate-400 dark:text-slate-500">{{ stat.label }}</p>
          </div>
        </div>
      </UiGlassCard>
    </div>

    <div>
      <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">Mulai Cepat</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <NuxtLink to="/dashboard/consultation" class="block group cursor-pointer">
          <UiGlassCard class="p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl hover:border-sky-200 dark:hover:border-sky-800">
            <div class="flex items-start gap-4">
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-sky-500/20 group-hover:scale-110 transition-transform duration-300">
                <svg class="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
              </div>
              <div class="flex-1">
                <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-1 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">Konsultasi Karir AI</h3>
                <p class="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">Tanyakan apapun tentang pilihan karir, jurusan kuliah, atau langkah yang perlu diambil setelah lulus.</p>
                <span class="inline-flex items-center gap-1 mt-3 text-xs font-semibold text-sky-600 dark:text-sky-400">
                  Mulai Konsultasi
                  <svg class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
                </span>
              </div>
            </div>
          </UiGlassCard>
        </NuxtLink>

        <NuxtLink to="/dashboard/interview" class="block group cursor-pointer">
          <UiGlassCard class="p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl hover:border-sky-200 dark:hover:border-sky-800">
            <div class="flex items-start gap-4">
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-sky-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-300">
                <svg class="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
              </div>
              <div class="flex-1">
                <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-1 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">Simulasi Wawancara</h3>
                <p class="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">Latih kemampuan wawancara dengan pertanyaan realistis dan dapatkan evaluasi langsung dari AI.</p>
                <span class="inline-flex items-center gap-1 mt-3 text-xs font-semibold text-sky-600 dark:text-sky-400">
                  Mulai Latihan
                  <svg class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
                </span>
              </div>
            </div>
          </UiGlassCard>
        </NuxtLink>
      </div>
    </div>

    <UiGlassCard class="p-6 border-l-4 border-sky-500">
      <div class="flex items-start gap-3">
        <svg class="w-5 h-5 text-sky-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" /></svg>
        <div>
          <h4 class="text-sm font-semibold text-slate-900 dark:text-white mb-1">💡 Tips Hari Ini</h4>
          <p class="text-sm text-slate-500 dark:text-slate-400">{{ dailyTip }}</p>
        </div>
      </div>
    </UiGlassCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: ['auth'] })
useSeoMeta({
  title: 'Dashboard - Pantau Perkembangan Karirmu | FuturePath',
  description: 'Lihat ringkasan aktivitas, hasil konsultasi, dan perkembangan simulasi wawancara kerjamu di dashboard FuturePath.',
})
const user = useSupabaseUser()
const userName = computed(() => user.value?.user_metadata?.username || user.value?.user_metadata?.full_name || user.value?.email?.split('@')[0] || 'Pengguna')
const greeting = computed(() => { const hour = new Date().getHours(); if (hour < 12) return `Selamat Pagi, ${userName.value}`; if (hour < 17) return `Selamat Siang, ${userName.value}`; return `Selamat Malam, ${userName.value}` })
const stats = [
  { value: '0', label: 'Sesi Konsultasi', bg: 'bg-sky-50 dark:bg-sky-950/30', iconColor: 'text-sky-600 dark:text-sky-400', icon: defineComponent({ template: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>` }) },
  { value: '0', label: 'Wawancara Selesai', bg: 'bg-sky-50 dark:bg-sky-950/30', iconColor: 'text-sky-600 dark:text-sky-400', icon: defineComponent({ template: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>` }) },
  { value: '—', label: 'Skor Terakhir', bg: 'bg-emerald-50 dark:bg-emerald-950/30', iconColor: 'text-emerald-600 dark:text-emerald-400', icon: defineComponent({ template: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.562.562 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" /></svg>` }) },
]
const tips = [ 'Saat wawancara, ceritakan pengalaman proyek nyata yang pernah kamu kerjakan, bukan hanya teori.', 'Latih cara memperkenalkan diri dalam 30 detik. Ini sering ditanyakan di awal wawancara!', 'Cari tahu tentang perusahaan sebelum wawancara. Pewawancara akan terkesan dengan persiapanmu.', 'Jangan takut bertanya balik kepada pewawancara. Ini menunjukkan minat dan keaktifanmu.', 'Persiapkan portfolio atau contoh karya untuk ditunjukkan saat wawancara teknis.' ]
const dailyTip = tips[new Date().getDate() % tips.length]
</script>
