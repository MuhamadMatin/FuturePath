<script setup lang="ts">
interface ConsultationMessageItem {
  id: string
  role: string
  content: string
  created_at: string
}

interface ConsultationDetail {
  id: string
  title: string
  status: string
  created_at: string
  updated_at?: string | null
  messages: ConsultationMessageItem[]
}

definePageMeta({ layout: 'dashboard', middleware: ['auth'] })

useSeoMeta({
  title: 'Detail Konsultasi Pendidikan - FuturePath',
  description: 'Lihat rincian obrolan konsultasi pendidikan AI kamu. Termasuk saran jurusan, perbandingan jalur studi, dan rekomendasi personal.',
  ogTitle: 'Detail Konsultasi Pendidikan - FuturePath',
  ogDescription: 'Rincian obrolan konsultasi pendidikan AI kamu di FuturePath.',
  robots: 'noindex, nofollow',
})

const route = useRoute()
const loading = ref(true)
const consultation = ref<ConsultationDetail | null>(null)
const { authFetch } = useAuthFetch()
const { userName } = useGetUsername()

const statusLabel = computed(() => {
  const status = consultation.value?.status
  if (status === 'pending_bk') return 'MENUNGGU BK'
  if (status === 'verified_bk') return 'DIVERIFIKASI BK'
  if (status === 'bk_takeover') return 'DIAMBIL ALIH BK'
  if (status === 'completed') return 'SELESAI'
  return 'DRAF AI'
})

function isGuruBkMessage(role: string): boolean {
  return role === 'guru_bk'
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

onMounted(async () => {
  try {
    const data = await authFetch<ConsultationDetail>(`/api/history/consultations/${route.params.id}`)
    consultation.value = data
  } catch (err: unknown) {
    console.error('Failed to fetch consultation:', err)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-5">
    <!-- Top Header -->
    <header class="flex items-center gap-3 border-b border-neutral-900 pb-3">
      <NuxtLink
        to="/education/consultant/history"
        aria-label="Kembali ke riwayat konsultasi pendidikan"
        class="inline-flex items-center justify-center min-h-11 min-w-11 bg-white border border-neutral-900 rounded-md text-neutral-900 hover:bg-subtle transition-colors shrink-0"
      >
        <Icon name="lucide:arrow-left" class="w-4 h-4" />
      </NuxtLink>

      <div class="flex-1 min-w-0">
        <h1 class="text-lg md:text-xl font-medium text-neutral-900 truncate">
          {{ consultation?.title || 'Detail Konsultasi Pendidikan' }}
        </h1>
        <p v-if="consultation" class="font-mono text-xs text-neutral-500">
          {{ formatDate(consultation.created_at) }}
        </p>
      </div>

      <span
        v-if="consultation"
        class="shrink-0 px-2.5 py-1 bg-amber-50 text-amber-900 border border-neutral-900 rounded-sm font-mono text-xs font-medium uppercase"
      >
        {{ statusLabel }}
      </span>
    </header>

    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <div
        v-for="i in 3"
        :key="i"
        class="p-5 bg-white border border-neutral-900 rounded-md animate-pulse space-y-2"
      >
        <div class="h-3.5 bg-neutral-200 rounded-sm w-40" />
        <div class="h-4 bg-subtle rounded-sm w-full" />
        <div class="h-4 bg-subtle rounded-sm w-4/5" />
      </div>
    </div>

    <!-- Messages Timeline -->
    <section
      v-else-if="consultation?.messages?.length"
      class="bg-white border border-neutral-900 rounded-md p-4 md:p-6 space-y-4"
    >
      <article
        v-for="msg in consultation.messages"
        :key="msg.id"
        :class="[
          'flex flex-col gap-1',
          msg.role === 'user' ? 'items-end' : 'items-start',
        ]"
      >
        <!-- Student Bubble -->
        <div
          v-if="msg.role === 'user'"
          class="max-w-[88%] md:max-w-[80%] bg-sky-50 border border-neutral-900 rounded-md p-3.5 shadow-brutal-sm space-y-1.5"
        >
          <div class="flex items-center justify-between gap-4 border-b border-neutral-300 pb-1">
            <span class="font-mono text-xs font-medium text-sky-700 uppercase">
              [{{ userName }} • SISWA]
            </span>
            <span class="font-mono text-xs text-neutral-500">
              {{ formatTime(msg.created_at) }}
            </span>
          </div>
          <p class="text-sm md:text-base font-normal text-neutral-900 leading-relaxed whitespace-pre-wrap">
            {{ msg.content }}
          </p>
        </div>

        <!-- Official Guru BK Bubble -->
        <div
          v-else-if="isGuruBkMessage(msg.role)"
          class="max-w-[92%] md:max-w-[88%] bg-emerald-50 border-2 border-neutral-900 rounded-md p-4 shadow-brutal-sm space-y-2"
        >
          <div class="flex items-center justify-between gap-4 border-b border-neutral-900 pb-1.5">
            <div class="flex items-center gap-1.5">
              <Icon name="lucide:badge-check" class="w-4 h-4 text-emerald-900 shrink-0" />
              <span class="font-mono text-xs font-medium text-emerald-900 uppercase">
                [GURU BK • TERVERIFIKASI]
              </span>
            </div>
            <span class="font-mono text-xs text-emerald-900">
              {{ formatTime(msg.created_at) }}
            </span>
          </div>
          <p class="text-sm md:text-base font-normal text-neutral-900 leading-relaxed whitespace-pre-wrap">
            {{ msg.content }}
          </p>
        </div>

        <!-- Provisional AI Bubble -->
        <div
          v-else
          class="max-w-[92%] md:max-w-[88%] bg-subtle border border-neutral-400 rounded-md p-3.5 md:p-4 space-y-2"
        >
          <div class="flex items-center justify-between gap-4 border-b border-neutral-300 pb-1.5">
            <span class="px-1.5 py-0.5 bg-amber-100 text-amber-900 border border-neutral-900 rounded-sm font-mono text-xs font-medium uppercase">
              [ASISTEN AI • SARAN SEMENTARA]
            </span>
            <span class="font-mono text-xs text-neutral-500">
              {{ formatTime(msg.created_at) }}
            </span>
          </div>
          <div class="text-sm md:text-base font-light text-neutral-900 leading-relaxed whitespace-pre-wrap">
            {{ msg.content }}
          </div>
        </div>
      </article>
    </section>

    <!-- No Messages -->
    <UiEmptyState
      v-else
      title="Tidak Ada Pesan"
      description="Sesi konsultasi pendidikan ini belum memiliki pesan."
    >
      <template #action>
        <NuxtLink
          to="/education/consultant"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
        >
          <span>Mulai Konsultasi Baru</span>
        </NuxtLink>
      </template>
    </UiEmptyState>

    <!-- Footer Action -->
    <div class="flex justify-between items-center pt-2">
      <NuxtLink
        to="/education/consultant/history"
        class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 bg-white text-neutral-900 text-sm border border-neutral-900 rounded-md hover:bg-subtle transition-colors"
      >
        <Icon name="lucide:arrow-left" class="w-4 h-4" />
        <span>Kembali ke Daftar</span>
      </NuxtLink>

      <NuxtLink
        to="/education/consultant"
        class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
      >
        <span>Konsultasi Baru</span>
        <Icon name="lucide:arrow-right" class="w-4 h-4" />
      </NuxtLink>
    </div>
  </div>
</template>
