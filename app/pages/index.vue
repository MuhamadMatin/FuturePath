<template>
  <div>
    <section class="relative min-h-screen flex items-center overflow-hidden pt-16">
      <div class="absolute inset-0 -z-10 pointer-events-none">
        <div class="absolute top-20 left-10 w-72 h-72 bg-sky-200/30 dark:bg-sky-900/15 rounded-full blur-3xl animate-float" />
        <div class="absolute bottom-20 right-10 w-96 h-96 bg-blue-300/20 dark:bg-blue-900/10 rounded-full blur-3xl animate-float animation-delay-200" />
        <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-100/20 dark:bg-sky-900/5 rounded-full blur-3xl" />
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div class="animate-fade-in mb-8">
          <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900 text-sky-700 dark:text-sky-400 text-sm font-medium">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
            Didukung oleh AI
          </span>
        </div>

        <h1 class="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-slate-900 dark:text-white leading-tight mb-6 animate-slide-up">
          Temukan Jalur Karir<br /><UiGradientText>Terbaikmu</UiGradientText>
        </h1>

        <p class="text-lg sm:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10 animate-slide-up animation-delay-200">
          Platform bimbingan konseling karir cerdas untuk siswa SMA & SMK. Persiapkan masa depanmu dengan panduan AI yang dipersonalisasi.
        </p>

        <div class="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up animation-delay-400">
          <UiBaseButton variant="secondary" to="#features" class="text-base">
            Pelajari Lebih Lanjut
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" /></svg>
          </UiBaseButton>
        </div>

        <div class="mt-16 animate-fade-in animation-delay-600">
          <p class="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-widest font-medium mb-4">Dibangun untuk siswa Indonesia</p>
          <div class="flex items-center justify-center gap-8">
            <div class="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <svg class="w-5 h-5 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>
              Aman & Terpercaya
            </div>
            <div class="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <svg class="w-5 h-5 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
              AI Cerdas
            </div>
            <div class="hidden sm:flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <svg class="w-5 h-5 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.636 50.636 0 00-2.658-.813A59.906 59.906 0 0112 3.493a59.903 59.903 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342" /></svg>
              Gratis untuk Siswa
            </div>
          </div>
        </div>
      </div>
    </section>

    <div id="features"><FeatureShowcase /></div>

    <section class="py-20 px-4 sm:px-6 bg-white dark:bg-dark-card">
      <div class="max-w-5xl mx-auto">
        <div class="text-center mb-14">
          <span class="inline-block px-4 py-1.5 rounded-full bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 text-xs font-semibold tracking-wide uppercase mb-4">Cara Kerja</span>
          <h2 class="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">Tiga Langkah <UiGradientText>Menuju Karirmu</UiGradientText></h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div v-for="(step, i) in steps" :key="i" class="text-center group">
            <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-sky-500/20 group-hover:scale-110 transition-transform duration-300">
              <span class="text-white text-xl font-bold">{{ i + 1 }}</span>
            </div>
            <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-2">{{ step.title }}</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="py-20 px-4 sm:px-6">
      <div class="max-w-4xl mx-auto">
        <UiGlassCard class="p-10 sm:p-14 text-center relative overflow-hidden">
          <div class="absolute -top-20 -right-20 w-60 h-60 bg-sky-200/30 dark:bg-sky-900/15 rounded-full blur-3xl pointer-events-none" />
          <div class="absolute -bottom-20 -left-20 w-60 h-60 bg-blue-300/30 dark:bg-blue-900/15 rounded-full blur-3xl pointer-events-none" />
          <div class="relative">
            <h2 class="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">Siap Menemukan <UiGradientText>Masa Depanmu?</UiGradientText></h2>
            <p class="text-slate-500 dark:text-slate-400 mb-8 max-w-xl mx-auto">Bergabung sekarang dan dapatkan panduan karir yang dipersonalisasi untuk masa depan yang lebih cerah.</p>
            <UiBaseButton variant="primary" to="/login" class="text-base !px-8 !py-4">
              Mulai Sekarang Gratis
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </UiBaseButton>
          </div>
        </UiGlassCard>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default', middleware: ['auth'] })
const user = useSupabaseUser()
if (user.value) navigateTo('/dashboard')
const steps = [
  { title: 'Masuk dengan Google', desc: 'Satu klik untuk masuk. Tanpa registrasi panjang, langsung akses semua fitur.' },
  { title: 'Ceritakan Minatmu', desc: 'Beritahu AI tentang minat, keahlian, dan jurusan sekolahmu untuk panduan yang tepat.' },
  { title: 'Dapatkan Panduan', desc: 'Terima rekomendasi karir, tips wawancara, dan rencana aksi yang dipersonalisasi.' },
]
useSeoMeta({
  title: 'FuturePath - Temukan Arah Karir & Kuliah yang Pas Buat Anak SMA/SMK',
  description: 'Bingung milih jurusan kuliah atau mau langsung kerja? FuturePath bantu siswa SMA dan SMK nentuin arah karir pakai tes minat, simulasi interview, dan konsultasi gampang.',
  ogTitle: 'FuturePath - Temukan Arah Karir & Kuliah yang Pas Buat Anak SMA/SMK',
  ogDescription: 'Bingung milih jurusan kuliah atau mau langsung kerja? FuturePath bantu siswa SMA dan SMK nentuin arah karir pakai tes minat, simulasi interview, dan konsultasi gampang.',
})
</script>
