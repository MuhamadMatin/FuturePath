<template>
  <div class="min-h-[calc(100vh-4rem)] flex flex-col animate-fade-in">
    <!-- Header -->
    <div class="mb-8">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-1">
            Riwayat
          </h1>
          <p class="text-sm text-slate-500 dark:text-slate-400">
            Halo, <span class="text-sky-600 dark:text-sky-400 font-medium">{{ userName }}</span> - berikut sesi konsultasi yang pernah kamu lakukan.
          </p>
        </div>
        <NuxtLink to="/education/consultant" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white text-sm font-semibold shadow-lg shadow-sky-500/20 hover:shadow-xl hover:shadow-sky-500/30 active:scale-[0.98] transition-all duration-300 whitespace-nowrap">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Konsultasi Baru
        </NuxtLink>
      </div>

      <!-- Search Bar -->
      <div class="relative mt-5">
        <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
          <svg class="w-[18px] h-[18px] text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
        </div>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Telusuri percakapan..."
          class="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100 transition-all duration-200 dark:bg-dark-card dark:border-dark-border dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-sky-500 dark:focus:ring-sky-900/40"
        />
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-3">
      <div v-for="i in 5" :key="i" class="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-100 dark:border-dark-border animate-pulse">
        <div class="w-10 h-10 rounded-lg bg-slate-200 dark:bg-dark-hover shrink-0" />
        <div class="flex-1 space-y-2">
          <div class="h-4 bg-slate-200 dark:bg-dark-hover rounded w-2/3" />
          <div class="h-3 bg-slate-200 dark:bg-dark-hover rounded w-full" />
        </div>
        <div class="h-3 bg-slate-200 dark:bg-dark-hover rounded w-20 shrink-0" />
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredConsultations.length === 0 && !searchQuery" class="flex-1 flex items-center justify-center">
      <div class="text-center max-w-sm mx-auto py-20">
        <div class="w-16 h-16 rounded-2xl bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center mx-auto mb-5">
          <svg class="w-8 h-8 text-sky-500 dark:text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>
        </div>
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-2">Belum Ada Konsultasi</h3>
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">Mulai konsultasi pertamamu dan dapatkan panduan karir dari AI yang memahami dunia kerja Indonesia.</p>
        <NuxtLink to="/education/consultant" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white text-sm font-semibold shadow-lg shadow-sky-500/20 hover:shadow-xl active:scale-[0.98] transition-all">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
          Mulai Konsultasi
        </NuxtLink>
      </div>
    </div>

    <!-- Search No Results -->
    <div v-else-if="filteredConsultations.length === 0 && searchQuery" class="text-center py-16">
      <p class="text-sm text-slate-400 dark:text-slate-500">Tidak ditemukan konsultasi yang sesuai dengan "<span class="text-slate-600 dark:text-slate-300 font-medium">{{ searchQuery }}</span>"</p>
    </div>

    <!-- Consultation List -->
    <div v-else class="space-y-2">
      <NuxtLink
        v-for="c in filteredConsultations"
        :key="c.id"
        :to="`/education/consultant/history/${c.id}`"
        class="group flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-dark-card border border-slate-100 dark:border-dark-border hover:border-sky-200 dark:hover:border-sky-800 hover:shadow-lg hover:shadow-sky-500/5 transition-all duration-300"
      >
        <!-- Icon -->
        <div :class="[
          'w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-200',
          c.status === 'active'
            ? 'bg-sky-50 dark:bg-sky-950/40'
            : 'bg-slate-100 dark:bg-dark-hover'
        ]">
          <svg :class="[
            'w-5 h-5',
            c.status === 'active'
              ? 'text-sky-500 dark:text-sky-400'
              : 'text-slate-400 dark:text-slate-500'
          ]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>
        </div>

        <!-- Content -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 mb-0.5">
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors truncate">{{ c.title }}</h3>
            <span v-if="c.status === 'active'" class="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 uppercase tracking-wider">Aktif</span>
          </div>
          <p v-if="c.snippet" class="text-xs text-slate-500 dark:text-slate-400 truncate">{{ c.snippet }}</p>
        </div>

        <!-- Date & Arrow -->
        <div class="flex items-center gap-3 shrink-0">
          <span class="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:block">{{ formatDate(c.created_at) }}</span>
          <svg class="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-sky-500 group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
        </div>
      </NuxtLink>
    </div>

    <!-- Stats Footer -->
    <div v-if="consultations.length > 0" class="mt-6 pt-4 border-t border-slate-100 dark:border-dark-border">
      <p class="text-xs text-slate-400 dark:text-slate-500">
        Total {{ consultations.length }} konsultasi
        <span v-if="searchQuery"> · {{ filteredConsultations.length }} hasil pencarian</span>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: ['auth'] })
useSeoMeta({
  title: 'Riwayat Konsultasi - Cek Lagi Saran Karirmu | FuturePath',
  description: 'Baca lagi obrolan dan saran-saran dari sesi konsultasi karir sebelumnya biar kamu nggak lupa sama rencana yang udah dibuat.',
})

const user = useSupabaseUser()
const loading = ref(true)
const consultations = ref<any[]>([])
const searchQuery = ref('')
const { authFetch } = useAuthFetch()
const { profile, fetchProfile } = useProfile()

const userName = computed(() => profile.value?.username || profile.value?.full_name || 'Pengguna')

const eduConsultations = computed(() => consultations.value.filter(c => c.title?.startsWith('[Pendidikan]')))

const filteredConsultations = computed(() => {
  if (!searchQuery.value.trim()) return eduConsultations.value
  const q = searchQuery.value.toLowerCase()
  return eduConsultations.value.filter((c) =>
    c.title?.toLowerCase().includes(q) || c.snippet?.toLowerCase().includes(q)
  )
})

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

onMounted(async () => {
  await fetchProfile()
  try {
    const data = await authFetch<any[]>('/api/history/consultations')
    consultations.value = data
  } catch (err) {
    console.error('Failed to fetch consultations:', err)
  } finally {
    loading.value = false
  }
})
</script>
