<template>
  <div class="min-h-[calc(100vh-4rem)] flex flex-col animate-fade-in">
    <!-- Header -->
    <div class="mb-8">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-1">
            Riwayat Wawancara
          </h1>
          <p class="text-sm text-slate-500 dark:text-slate-400">
            Halo, <span class="text-sky-600 dark:text-sky-400 font-medium">{{ userName }}</span> - berikut hasil simulasi wawancaramu.
          </p>
        </div>
        <NuxtLink to="/education/interview" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white text-sm font-semibold shadow-lg shadow-sky-500/20 hover:shadow-xl hover:shadow-sky-500/30 active:scale-[0.98] transition-all duration-300 whitespace-nowrap">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Mulai Wawancara
        </NuxtLink>
      </div>

      <!-- Search & Stats Bar -->
      <div class="flex flex-col sm:flex-row gap-3 mt-5">
        <div class="relative flex-1">
          <div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
            <svg class="w-[18px] h-[18px] text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
          </div>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Telusuri wawancara..."
            class="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100 transition-all duration-200 dark:bg-dark-card dark:border-dark-border dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-sky-500 dark:focus:ring-sky-900/40"
          />
        </div>
        <!-- Average Score Badge -->
        <div v-if="interviews.length > 0" class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border shrink-0">
          <svg class="w-[18px] h-[18px] text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" /></svg>
          <span class="text-xs text-slate-500 dark:text-slate-400">Rata-rata:</span>
          <span class="text-sm font-bold" :class="scoreTextColor(averageScore)">{{ averageScore }}</span>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="i in 6" :key="i" class="p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-100 dark:border-dark-border animate-pulse">
        <div class="w-16 h-16 rounded-full bg-slate-200 dark:bg-dark-hover mx-auto mb-4" />
        <div class="h-4 bg-slate-200 dark:bg-dark-hover rounded w-3/4 mx-auto mb-2" />
        <div class="h-3 bg-slate-200 dark:bg-dark-hover rounded w-1/2 mx-auto" />
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredInterviews.length === 0 && !searchQuery" class="flex-1 flex items-center justify-center">
      <div class="text-center max-w-sm mx-auto py-20">
        <div class="w-16 h-16 rounded-2xl bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center mx-auto mb-5">
          <svg class="w-8 h-8 text-sky-500 dark:text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
        </div>
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-2">Belum Ada Wawancara</h3>
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">Mulai simulasi wawancara pertamamu dan dapatkan evaluasi dari AI profesional.</p>
        <NuxtLink to="/education/interview" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white text-sm font-semibold shadow-lg shadow-sky-500/20 hover:shadow-xl active:scale-[0.98] transition-all">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
          Mulai Wawancara
        </NuxtLink>
      </div>
    </div>

    <!-- Search No Results -->
    <div v-else-if="filteredInterviews.length === 0 && searchQuery" class="text-center py-16">
      <p class="text-sm text-slate-400 dark:text-slate-500">Tidak ditemukan wawancara yang sesuai dengan "<span class="text-slate-600 dark:text-slate-300 font-medium">{{ searchQuery }}</span>"</p>
    </div>

    <!-- Interview Grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <NuxtLink
        v-for="interview in filteredInterviews"
        :key="interview.id"
        :to="`/education/interview/history/${interview.id}`"
        class="group p-5 rounded-xl bg-white dark:bg-dark-card border border-slate-100 dark:border-dark-border hover:border-sky-200 dark:hover:border-sky-800 hover:shadow-lg hover:shadow-sky-500/5 transition-all duration-300"
      >
        <!-- Score Circle -->
        <div class="relative w-20 h-20 mx-auto mb-4">
          <svg class="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" stroke-width="5" fill="none" class="stroke-slate-100 dark:stroke-dark-hover" />
            <circle
              cx="50" cy="50" r="42" stroke-width="5" fill="none" stroke-linecap="round"
              :class="scoreStrokeColor(interview.final_score)"
              :stroke-dasharray="circumference"
              :stroke-dashoffset="scoreOffset(interview.final_score)"
              class="transition-all duration-700"
            />
          </svg>
          <div class="absolute inset-0 flex items-center justify-center">
            <span class="text-xl font-bold" :class="scoreTextColor(interview.final_score)">{{ interview.final_score ?? '-' }}</span>
          </div>
        </div>

        <!-- Info -->
        <div class="text-center">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white mb-1 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors line-clamp-1">{{ interview.target_role }}</h3>
          <div class="flex items-center justify-center gap-2 mb-2">
            <span :class="[
              'text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider',
              interview.difficulty === 'hard'
                ? 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400'
                : interview.difficulty === 'medium'
                  ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400'
                  : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400'
            ]">{{ formatDifficulty(interview.difficulty) }}</span>
          </div>
          <p class="text-[11px] text-slate-400 dark:text-slate-500">{{ formatDate(interview.created_at) }}</p>
        </div>
      </NuxtLink>
    </div>

    <!-- Stats Footer -->
    <div v-if="interviews.length > 0" class="mt-6 pt-4 border-t border-slate-100 dark:border-dark-border">
      <p class="text-xs text-slate-400 dark:text-slate-500">
        Total {{ interviews.length }} wawancara
        <span v-if="searchQuery"> · {{ filteredInterviews.length }} hasil pencarian</span>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: ['auth'] })
useSeoMeta({
  title: 'Hasil Simulasi Wawancara - Cek Nilai Kamu | FuturePath',
  description: 'Lihat daftar hasil latihan interview kerjamu. Cek di mana yang masih kurang dan apa aja yang udah bagus buat persiapan kerja nanti.',
})

const user = useSupabaseUser()
const loading = ref(true)
const interviews = ref<any[]>([])
const searchQuery = ref('')
const { authFetch } = useAuthFetch()
const { profile, fetchProfile } = useProfile()

const circumference = 2 * Math.PI * 42
const userName = computed(() => profile.value?.username || profile.value?.full_name || 'Pengguna')

const eduInterviews = computed(() => interviews.value.filter(i => i.target_role?.startsWith('Beasiswa')))

const averageScore = computed(() => {
  const scored = eduInterviews.value.filter((i) => typeof i.final_score === 'number')
  if (scored.length === 0) return 0
  return Math.round(scored.reduce((sum, i) => sum + i.final_score, 0) / scored.length)
})

const filteredInterviews = computed(() => {
  if (!searchQuery.value.trim()) return eduInterviews.value
  const q = searchQuery.value.toLowerCase()
  return eduInterviews.value.filter((i) =>
    i.target_role?.toLowerCase().includes(q) || formatDifficulty(i.difficulty).toLowerCase().includes(q)
  )
})

function scoreOffset(score: number | null) {
  if (!score) return circumference
  return circumference - (score / 100) * circumference
}

function scoreStrokeColor(score: number | null) {
  if (!score) return 'stroke-slate-300 dark:stroke-slate-600'
  if (score >= 80) return 'stroke-emerald-500'
  if (score >= 60) return 'stroke-sky-500'
  return 'stroke-red-500'
}

function scoreTextColor(score: number | null | number) {
  if (!score) return 'text-slate-400 dark:text-slate-500'
  if (score >= 80) return 'text-emerald-600 dark:text-emerald-400'
  if (score >= 60) return 'text-sky-600 dark:text-sky-400'
  return 'text-red-600 dark:text-red-400'
}

function formatDifficulty(d: string) {
  const map: Record<string, string> = { easy: 'Mudah', medium: 'Sedang', hard: 'Sulit' }
  return map[d] || d
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

onMounted(async () => {
  await fetchProfile()
  try {
    const data = await authFetch<any[]>('/api/history/interviews')
    interviews.value = data
  } catch (err) {
    console.error('Failed to fetch interviews:', err)
  } finally {
    loading.value = false
  }
})
</script>
