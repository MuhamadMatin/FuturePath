<template>
  <div class="max-w-3xl mx-auto space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex items-center gap-3">
      <NuxtLink
        to="/education/interview/history"
        class="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-hover transition-colors"
      >
        <svg class="w-5 h-5 text-slate-500 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
      </NuxtLink>
      <div class="flex-1 min-w-0">
        <h1 class="text-xl font-bold text-slate-900 dark:text-white truncate">{{ simulation?.target_role || 'Detail Wawancara' }}</h1>
        <p v-if="simulation" class="text-xs text-slate-400 dark:text-slate-500">{{ formatDate(simulation.created_at) }} · {{ formatDifficulty(simulation.difficulty) }}</p>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <UiGlassCard class="p-8"><div class="w-32 h-32 rounded-full bg-slate-200 dark:bg-dark-hover mx-auto animate-pulse" /></UiGlassCard>
      <UiGlassCard class="p-6"><div class="h-24 bg-slate-200 dark:bg-dark-hover rounded animate-pulse" /></UiGlassCard>
    </div>

    <template v-else-if="simulation">
      <!-- Score Card -->
      <ScoreCard v-if="simulation.final_score != null" :score="simulation.final_score" title="Skor Keseluruhan" />

      <!-- Summary -->
      <UiGlassCard v-if="feedback?.summary" class="p-6">
        <h3 class="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <svg class="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" /></svg>
          Ringkasan Evaluasi {{ userName }}
        </h3>
        <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{{ feedback.summary }}</p>
      </UiGlassCard>

      <!-- Detailed Feedback -->
      <div v-if="feedback?.feedback?.length" class="space-y-4">
        <h3 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <svg class="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>
          Detail per Pertanyaan
        </h3>
        <UiGlassCard v-for="(fb, i) in feedback.feedback" :key="i" class="p-5">
          <div class="flex items-start justify-between gap-4 mb-3">
            <h4 class="text-sm font-semibold text-slate-800 dark:text-slate-200"><span class="text-sky-600 dark:text-sky-400">Q{{ i + 1 }}.</span> {{ fb.question }}</h4>
            <span :class="['text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0', fb.score >= 80 ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' : fb.score >= 60 ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' : 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400']">{{ fb.score }}/100</span>
          </div>
          <!-- User answer from messages -->
          <p v-if="getUserAnswer(i)" class="text-xs text-slate-400 dark:text-slate-500 mb-2 italic">"{{ getUserAnswer(i) }}"</p>
          <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{{ fb.comment }}</p>
        </UiGlassCard>
      </div>

      <!-- Back Button -->
      <div class="text-center pt-4">
        <UiBaseButton variant="secondary" to="/education/interview/history">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          Kembali ke Daftar
        </UiBaseButton>
      </div>
    </template>

    <!-- Not Found -->
    <UiEmptyState
      v-else
      title="Tidak Ditemukan"
      description="Simulasi wawancara yang kamu cari tidak ditemukan."
    >
      <template #action>
        <UiBaseButton to="/dashboard/history/interviews">Kembali ke Daftar</UiBaseButton>
      </template>
    </UiEmptyState>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: ['auth'] })
useSeoMeta({
  title: 'Detail Hasil Wawancara - FuturePath',
  description: 'Rincian evaluasi dan masukan dari latihan wawancara kerjamu.',
})

const route = useRoute()
const loading = ref(true)
const simulation = ref<any>(null)
const { authFetch } = useAuthFetch()
const { fetchProfile } = useProfile()
const { userName } = useGetUsername()

const feedback = computed(() => {
  if (typeof simulation.value?.ai_feedback === 'string') {
    try { return JSON.parse(simulation.value.ai_feedback) } catch { return null }
  }
  return simulation.value?.ai_feedback
})

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

function formatDifficulty(d: string) {
  const map: Record<string, string> = { easy: 'Mudah', medium: 'Sedang', hard: 'Sulit' }
  return map[d] || d
}

function getUserAnswer(questionIndex: number): string {
  // Messages alternate: assistant (question), user (answer)
  const messages = simulation.value?.messages || []
  const userMessages = messages.filter((m: any) => m.role === 'user')
  return userMessages[questionIndex]?.content || ''
}

onMounted(async () => {
  await fetchProfile()
  try {
    const data = await authFetch(`/api/history/interviews/${route.params.id}`)
    simulation.value = data
  } catch (err) {
    console.error('Failed to fetch interview:', err)
  } finally {
    loading.value = false
  }
})
</script>
