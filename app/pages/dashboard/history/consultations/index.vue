<template>
  <div class="max-w-4xl mx-auto space-y-6 animate-fade-in">
    <div>
      <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-1">Riwayat Konsultasi</h1>
      <p class="text-sm text-slate-500 dark:text-slate-400">Lihat kembali sesi konsultasi karir yang pernah kamu lakukan</p>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <UiGlassCard v-for="i in 4" :key="i" class="p-5">
        <div class="space-y-3 animate-pulse">
          <div class="h-4 bg-slate-200 dark:bg-dark-hover rounded w-3/4" />
          <div class="h-3 bg-slate-200 dark:bg-dark-hover rounded w-full" />
          <div class="h-3 bg-slate-200 dark:bg-dark-hover rounded w-1/2" />
        </div>
      </UiGlassCard>
    </div>

    <!-- Empty State -->
    <UiEmptyState
      v-else-if="consultations.length === 0"
      title="Belum Ada Riwayat"
      description="Kamu belum pernah melakukan konsultasi karir. Mulai konsultasi pertamamu sekarang!"
    >
      <template #icon>
        <svg class="w-8 h-8 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>
      </template>
      <template #action>
        <UiBaseButton to="/dashboard/consultation">Mulai Konsultasi</UiBaseButton>
      </template>
    </UiEmptyState>

    <!-- Consultation List -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <NuxtLink
        v-for="c in consultations"
        :key="c.id"
        :to="`/dashboard/history/consultations/${c.id}`"
        class="block group"
      >
        <UiGlassCard class="p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:border-sky-200 dark:hover:border-sky-800">
          <div class="flex items-start justify-between gap-3 mb-3">
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors line-clamp-1">{{ c.title }}</h3>
            <span :class="[
              'text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 uppercase tracking-wider',
              c.status === 'active'
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                : 'bg-slate-100 text-slate-500 dark:bg-dark-hover dark:text-slate-400'
            ]">{{ c.status === 'active' ? 'Aktif' : 'Selesai' }}</span>
          </div>
          <p v-if="c.snippet" class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3 leading-relaxed">{{ c.snippet }}...</p>
          <div class="flex items-center justify-between">
            <span class="text-[11px] text-slate-400 dark:text-slate-500">{{ formatDate(c.created_at) }}</span>
            <svg class="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-sky-500 group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
          </div>
        </UiGlassCard>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: ['auth'] })
useHead({ title: 'Riwayat Konsultasi — FuturePath' })

const loading = ref(true)
const consultations = ref<any[]>([])
const { authFetch } = useAuthFetch()

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

onMounted(async () => {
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
