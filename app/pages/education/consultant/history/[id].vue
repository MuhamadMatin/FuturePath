<template>
  <div class="max-w-3xl mx-auto space-y-6 animate-fade-in">
    <!-- Header -->
    <div class="flex items-center gap-3">
      <NuxtLink
        to="/education/consultant/history"
        class="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-hover transition-colors"
      >
        <svg class="w-5 h-5 text-slate-500 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
      </NuxtLink>
      <div class="flex-1 min-w-0">
        <h1 class="text-xl font-bold text-slate-900 dark:text-white truncate">{{ consultation?.title || 'Detail Konsultasi' }}</h1>
        <p v-if="consultation" class="text-xs text-slate-400 dark:text-slate-500">{{ formatDate(consultation.created_at) }}</p>
      </div>
      <span v-if="consultation" :class="[
        'text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shrink-0',
        consultation.status === 'active'
          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
          : 'bg-slate-100 text-slate-500 dark:bg-dark-hover dark:text-slate-400'
      ]">{{ consultation.status === 'active' ? 'Aktif' : 'Selesai' }}</span>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <div v-for="i in 3" :key="i" class="animate-pulse">
        <UiGlassCard class="p-5"><div class="h-16 bg-slate-200 dark:bg-dark-hover rounded" /></UiGlassCard>
      </div>
    </div>

    <!-- Messages Timeline -->
    <div v-else-if="consultation?.messages?.length" class="space-y-4">
      <div v-for="(msg, i) in consultation.messages" :key="i" class="animate-slide-up" :style="{ animationDelay: `${i * 50}ms` }">
        <!-- User Message -->
        <div v-if="msg.role === 'user'" class="flex justify-end mb-4">
          <div class="bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-2xl rounded-tr-md px-5 py-3 max-w-[80%] shadow-md">
            <p class="text-sm leading-relaxed whitespace-pre-wrap">{{ msg.content }}</p>
            <p class="text-[10px] text-sky-100 mt-2 text-right">{{ formatTime(msg.created_at) }}</p>
          </div>
        </div>

        <!-- AI Message -->
        <div v-else class="mb-4">
          <UiGlassCard class="p-5 max-w-[90%]">
            <div class="flex items-center gap-2 mb-3">
              <div class="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
                <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
              </div>
              <span class="text-xs font-semibold text-sky-600 dark:text-sky-400">Konsultan AI</span>
              <span class="text-[10px] text-slate-400 dark:text-slate-500 ml-auto">{{ formatTime(msg.created_at) }}</span>
            </div>
            <div class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{{ msg.content }}</div>
          </UiGlassCard>
        </div>
      </div>
    </div>

    <!-- No Messages -->
    <UiEmptyState
      v-else
      title="Tidak Ada Pesan"
      description="Sesi konsultasi ini tidak memiliki pesan."
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: ['auth'] })
useSeoMeta({
  title: 'Detail Konsultasi - FuturePath',
  description: 'Rincian obrolan konsultasi karir kamu.',
})

const route = useRoute()
const loading = ref(true)
const consultation = ref<any>(null)
const { authFetch } = useAuthFetch()
const { fetchProfile } = useProfile()
const { userName } = useGetUsername()

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

onMounted(async () => {
  await fetchProfile()
  try {
    const data = await authFetch(`/api/history/consultations/${route.params.id}`)
    consultation.value = data
  } catch (err) {
    console.error('Failed to fetch consultation:', err)
  } finally {
    loading.value = false
  }
})
</script>
