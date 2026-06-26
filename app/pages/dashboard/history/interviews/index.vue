<template>
  <div class="max-w-4xl mx-auto space-y-6 animate-fade-in">
    <div>
      <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-1">Riwayat Wawancara</h1>
      <p class="text-sm text-slate-500 dark:text-slate-400">Lihat kembali hasil simulasi wawancara yang telah kamu selesaikan</p>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <UiGlassCard v-for="i in 6" :key="i" class="p-5">
        <div class="space-y-3 animate-pulse">
          <div class="w-16 h-16 rounded-full bg-slate-200 dark:bg-dark-hover mx-auto" />
          <div class="h-4 bg-slate-200 dark:bg-dark-hover rounded w-3/4 mx-auto" />
          <div class="h-3 bg-slate-200 dark:bg-dark-hover rounded w-1/2 mx-auto" />
        </div>
      </UiGlassCard>
    </div>

    <!-- Empty State -->
    <UiEmptyState
      v-else-if="interviews.length === 0"
      title="Belum Ada Riwayat"
      description="Kamu belum pernah menyelesaikan simulasi wawancara. Mulai latihanmu sekarang!"
    >
      <template #icon>
        <svg class="w-8 h-8 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
      </template>
      <template #action>
        <UiBaseButton to="/dashboard/interview">Mulai Wawancara</UiBaseButton>
      </template>
    </UiEmptyState>

    <!-- Interview Grid -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <NuxtLink
        v-for="interview in interviews"
        :key="interview.id"
        :to="`/dashboard/history/interviews/${interview.id}`"
        class="block group"
      >
        <UiGlassCard class="p-5 text-center transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:border-sky-200 dark:hover:border-sky-800">
          <!-- Mini Score Circle -->
          <div class="relative w-20 h-20 mx-auto mb-4">
            <svg class="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" stroke-width="6" fill="none" class="stroke-slate-100 dark:stroke-dark-hover" />
              <circle
                cx="50" cy="50" r="42" stroke-width="6" fill="none" stroke-linecap="round"
                :class="scoreColor(interview.final_score)"
                :stroke-dasharray="circumference"
                :stroke-dashoffset="scoreOffset(interview.final_score)"
                class="transition-all duration-700"
              />
            </svg>
            <div class="absolute inset-0 flex items-center justify-center">
              <span class="text-lg font-bold text-slate-900 dark:text-white">{{ interview.final_score ?? '—' }}</span>
            </div>
          </div>

          <h3 class="text-sm font-semibold text-slate-900 dark:text-white mb-1 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors line-clamp-1">{{ interview.target_role }}</h3>
          <p class="text-[11px] text-slate-400 dark:text-slate-500 mb-2">{{ formatDifficulty(interview.difficulty) }}</p>
          <p class="text-[11px] text-slate-400 dark:text-slate-500">{{ formatDate(interview.created_at) }}</p>
        </UiGlassCard>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: ['auth'] })
useHead({ title: 'Riwayat Wawancara — FuturePath' })

const loading = ref(true)
const interviews = ref<any[]>([])
const { authFetch } = useAuthFetch()

const circumference = 2 * Math.PI * 42

function scoreOffset(score: number | null) {
  if (!score) return circumference
  return circumference - (score / 100) * circumference
}

function scoreColor(score: number | null) {
  if (!score) return 'stroke-slate-300'
  if (score >= 80) return 'stroke-emerald-500'
  if (score >= 60) return 'stroke-amber-500'
  return 'stroke-red-500'
}

function formatDifficulty(d: string) {
  const map: Record<string, string> = { easy: 'Mudah', medium: 'Sedang', hard: 'Sulit' }
  return map[d] || d
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

onMounted(async () => {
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
