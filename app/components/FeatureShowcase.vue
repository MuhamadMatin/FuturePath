<template>
  <section class="py-20 px-4 sm:px-6">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-14 animate-fade-in">
        <span class="inline-block px-4 py-1.5 rounded-full bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 text-xs font-semibold tracking-wide uppercase mb-4">Fitur Unggulan</span>
        <h2 class="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">Semua yang Kamu Butuhkan <UiGradientText>dalam Satu Platform</UiGradientText></h2>
        <p class="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Dari konsultasi karir hingga simulasi wawancara, FuturePath membantu mempersiapkan masa depanmu.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-fr">
        <div class="md:col-span-2 lg:col-span-2 animate-slide-up">
          <BentoCard color="blue" to="/dashboard/consultation"><BentoCardContent title="Konsultan Karir AI" description="Dapatkan panduan karir yang dipersonalisasi dari AI yang memahami konteks pendidikan Indonesia. Seperti guru BK yang selalu siap membantumu kapan saja." icon="sparkle" color="blue" /></BentoCard>
        </div>
        <div class="animate-slide-up animation-delay-200">
          <BentoCard color="blue" to="/dashboard/interview"><BentoCardContent title="Simulasi Wawancara" description="Latih kemampuan wawancaramu dengan skenario realistis dan dapatkan evaluasi mendetail." icon="user" color="blue" /></BentoCard>
        </div>
        <div class="animate-slide-up animation-delay-400">
          <BentoCard color="emerald"><BentoCardContent title="Analisis Potensi" description="Kenali kekuatan dan area pengembanganmu berdasarkan minat dan kompetensi yang kamu miliki." icon="chart" color="emerald" /></BentoCard>
        </div>
        <div class="md:col-span-2 animate-slide-up animation-delay-600">
          <BentoCard color="amber"><BentoCardContent title="Panduan Terpercaya" description="Dibangun dengan AI terdepan dan dirancang khusus untuk siswa SMA & SMK di Indonesia. Semua saran berdasarkan data dan realita dunia kerja." icon="shield" color="amber" /></BentoCard>
        </div>
      </div>
    </div>
  </section>
</template>
