<script setup lang="ts">
definePageMeta({ layout: "dashboard", middleware: ["role"] });

useSeoMeta({
  title: "Lanjutkan Konsultasi Pendidikan - FuturePath",
  description:
    "Lanjutkan obrolan konsultasi pendidikan AI kamu dari sesi sebelumnya. Dapatkan saran lanjutan mengenai jurusan kuliah, SNBP/SNBT, dan beasiswa.",
  ogTitle: "Lanjutkan Konsultasi Pendidikan - FuturePath",
  ogDescription:
    "Lanjutkan diskusi pendidikan dan studi lanjutmu bersama AI Konsultan FuturePath.",
  robots: "noindex, nofollow",
});

const route = useRoute();
const consultationIdParam = computed(() => String(route.params.id || ""));

const {
  messages,
  userInput,
  loading,
  resumeLoading,
  textareaRef,
  consultationId,
  isAiPaused,
  sessionUrgency,
  escalatedToBk,
  escalating,
  escalationMessage,
  sendMessage,
  escalateToBk,
  autoResize,
  loadExistingSession,
} = useAIConsultation("/api/education/consultations");

const { userName } = useGetUsername();
const { educations, fetchProfile } = useProfile();

const chatEndRef = ref<HTMLElement>();
const sessionTitle = ref("");
const sessionDate = ref("");
const loadFailed = ref(false);
const bkNoticeVisible = ref(false);

const activeConsultationId = useState<string | null>(
  "active-consultation-id",
  () => null,
);
const consultationEscalationTrigger = useState<number>(
  "consultation-escalation-trigger",
  () => 0,
);

const studentBadgeLabel = computed(() => {
  const major = educations.value[0]?.major;
  return major ? `SISWA ${major.toUpperCase()}` : "SISWA AKTIF";
});

const activeSessionLabel = computed(() => {
  const id = consultationId.value || consultationIdParam.value;
  if (id) {
    return `SESI AKTIF #${id.slice(0, 6).toUpperCase()} • KONSULTASI PENDIDIKAN`;
  }
  return "SESI AKTIF • KONSULTASI PENDIDIKAN";
});

function isGuruBkMessage(role: string): boolean {
  return role === "guru_bk";
}

async function handleRequestBk() {
  const result = await escalateToBk(
    "Permintaan validasi lanjutan pilihan studi/jurusan bersama Guru BK.",
  );
  if (result.message) {
    bkNoticeVisible.value = true;
  }
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function scrollToLatest() {
  nextTick(() => {
    chatEndRef.value?.scrollIntoView({ behavior: "smooth", block: "end" });
  });
}

watch(
  consultationId,
  (id) => {
    activeConsultationId.value = id || consultationIdParam.value || null;
  },
  { immediate: true },
);

watch(consultationEscalationTrigger, (count, prev) => {
  if (count > prev) {
    void handleRequestBk();
  }
});

watch(escalationMessage, (msg) => {
  if (msg) {
    bkNoticeVisible.value = true;
  }
});

watch(() => messages.value.length, scrollToLatest);

onMounted(async () => {
  if (educations.value.length === 0) {
    fetchProfile();
  }

  const meta = await loadExistingSession(consultationIdParam.value);
  if (meta) {
    sessionTitle.value = meta.title;
    sessionDate.value = formatDate(meta.created_at);
    activeConsultationId.value = meta.id;
    scrollToLatest();
  } else {
    loadFailed.value = true;
  }
});

onBeforeUnmount(() => {
  activeConsultationId.value = null;
  bkNoticeVisible.value = false;
});
</script>

<template>
  <div
    class="w-full md:max-w-2xl lg:max-w-3xl mx-auto flex flex-col gap-4 min-w-0"
  >
    <!-- Top Session & Guru BK Action Bar (Mobile Only -> Moves to Top Navbar on Tablet & Desktop) -->
    <header
      class="flex flex-col gap-2.5 pb-3 border-b border-neutral-900 md:hidden"
    >
      <div class="flex items-center justify-between gap-2.5 min-w-0">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-2.5 h-2.5 rounded-full bg-sky-600 shrink-0" />
          <h1
            class="font-mono text-xs font-semibold tracking-wider text-neutral-900 uppercase truncate"
          >
            {{ activeSessionLabel }}
          </h1>
        </div>

        <NuxtLink
          to="/education/consultant/history"
          class="inline-flex items-center justify-center gap-1.5 min-h-11 px-3 py-2 bg-white hover:bg-subtle text-neutral-900 font-mono text-xs font-medium uppercase border border-neutral-900 rounded-md shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all shrink-0"
        >
          <Icon name="lucide:history" class="w-4 h-4 shrink-0" />
          <span>Riwayat</span>
        </NuxtLink>
      </div>

      <div
        class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
      >
        <div
          class="inline-flex items-center justify-center sm:justify-start gap-1.5 min-h-11 px-3 py-1.5 bg-emerald-100 text-emerald-900 border border-neutral-900 rounded-md shadow-brutal-sm"
        >
          <span
            class="w-2 h-2 rounded-full bg-emerald-700 animate-pulse shrink-0"
          />
          <span
            class="font-mono text-xs font-semibold uppercase tracking-wider"
          >
            STATUS: GURU BK MENDAMPINGI
          </span>
        </div>

        <button
          type="button"
          :disabled="escalating"
          class="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-900 rounded-md text-xs sm:text-sm font-medium shadow-brutal-accent active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all shrink-0 disabled:opacity-60"
          @click="handleRequestBk"
        >
          <Icon
            :name="escalating ? 'lucide:loader-2' : 'lucide:user-check'"
            :class="[
              'w-4 h-4 text-emerald-200 shrink-0',
              escalating ? 'animate-spin' : '',
            ]"
          />
          <span>
            {{
              escalating
                ? "Menghubungkan..."
                : escalatedToBk
                  ? "Terhubung ke Guru BK"
                  : "Hubungkan ke Guru BK"
            }}
          </span>
        </button>
      </div>
    </header>

    <!-- Live Guru BK Takeover Banner (`is_ai_paused === true`) -->
    <div
      v-if="isAiPaused"
      role="status"
      class="bg-emerald-100 border-2 border-neutral-900 rounded-md p-3.5 shadow-brutal-sm flex items-start gap-2.5"
    >
      <Icon
        name="lucide:badge-check"
        class="w-4 h-4 text-emerald-900 shrink-0 mt-0.5"
      />
      <div class="space-y-0.5 text-xs sm:text-sm text-emerald-950">
        <p class="font-mono text-xs font-semibold uppercase text-emerald-900">
          AI Dijeda • Sesi Diambil Alih Langsung oleh Guru BK
        </p>
        <p class="leading-relaxed">
          Pesan yang kamu kirim akan langsung diteruskan ke Guru BK sekolahmu
          tanpa balasan otomatis AI.
        </p>
      </div>
    </div>

    <!-- Inline Guru BK Escalation Confirmation Notice -->
    <div
      v-if="bkNoticeVisible && escalationMessage"
      role="status"
      class="bg-emerald-50 border border-neutral-900 rounded-md p-3.5 shadow-brutal-sm flex items-start justify-between gap-3"
    >
      <div class="space-y-1 text-xs sm:text-sm text-emerald-950">
        <p class="font-mono text-xs font-semibold uppercase text-emerald-900">
          {{
            sessionUrgency === "high"
              ? "Eskalasi Prioritas ke Guru BK"
              : "Status Pendampingan Guru BK"
          }}
        </p>
        <p class="font-normal leading-relaxed">
          {{ escalationMessage }}
        </p>
      </div>
      <button
        type="button"
        class="min-h-11 min-w-11 inline-flex items-center justify-center border border-neutral-900 rounded-md bg-white text-neutral-900 hover:bg-subtle shrink-0 transition-colors"
        aria-label="Tutup pemberitahuan Guru BK"
        @click="bkNoticeVisible = false"
      >
        <Icon name="lucide:x" class="w-4 h-4" />
      </button>
    </div>

    <!-- Resumed Session Title Strip -->
    <div
      v-if="sessionTitle && !resumeLoading"
      class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-neutral-300"
    >
      <div class="min-w-0 flex-1">
        <h2 class="text-sm md:text-base font-medium text-neutral-900 truncate">
          {{ sessionTitle }}
        </h2>
        <p v-if="sessionDate" class="font-mono text-xs text-neutral-500">
          DIMULAI {{ sessionDate.toUpperCase() }}
        </p>
      </div>

      <NuxtLink
        to="/education/consultant"
        class="inline-flex items-center justify-center gap-1.5 min-h-11 px-3 py-1.5 bg-white hover:bg-subtle text-neutral-900 font-mono text-xs uppercase border border-neutral-900 rounded-md shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all shrink-0"
      >
        <Icon name="lucide:plus" class="w-3.5 h-3.5 shrink-0" />
        <span>Sesi Baru</span>
      </NuxtLink>
    </div>

    <!-- Loading Skeleton -->
    <section
      v-if="resumeLoading"
      class="flex flex-col gap-4"
      aria-label="Memuat percakapan"
    >
      <div
        v-for="i in 4"
        :key="i"
        :class="[
          'p-4 rounded-md border border-neutral-900 animate-pulse space-y-2',
          i % 2 === 1
            ? 'self-end w-11/12 md:w-5/6 bg-sky-100'
            : 'self-start w-full md:w-11/12 bg-subtle',
        ]"
      >
        <div class="h-3 bg-neutral-300 rounded-sm w-40" />
        <div class="h-3.5 bg-neutral-200 rounded-sm w-full" />
        <div class="h-3.5 bg-neutral-200 rounded-sm w-3/4" />
      </div>
    </section>

    <!-- Not Found / Error Fallback -->
    <UiEmptyState
      v-else-if="loadFailed"
      title="Sesi Konsultasi Tidak Ditemukan"
      description="Riwayat konsultasi pendidikan ini tidak tersedia atau sudah dihapus."
    >
      <template #icon>
        <Icon
          name="lucide:message-square-off"
          class="w-6 h-6 text-neutral-700"
        />
      </template>
      <template #action>
        <NuxtLink
          to="/education/consultant/history"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
        >
          <Icon name="lucide:arrow-left" class="w-4 h-4" />
          <span>Kembali ke Riwayat</span>
        </NuxtLink>
      </template>
    </UiEmptyState>

    <!-- Active Resumed Chat Stream + Sticky Bottom Input -->
    <template v-else>
      <section
        class="flex flex-col gap-4"
        aria-label="Percakapan konsultasi pendidikan"
      >
        <template v-for="(msg, index) in messages" :key="index">
          <!-- Student Bubble -->
          <article
            v-if="msg.role === 'user'"
            class="flex flex-col self-end w-11/12 md:w-5/6 bg-sky-100 border border-neutral-900 rounded-md p-3.5 md:p-4 text-neutral-900 shadow-brutal-sm"
          >
            <div
              class="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-neutral-900/20"
            >
              <div class="flex items-center gap-1.5 text-sky-800 min-w-0">
                <Icon name="lucide:user" class="w-4 h-4 shrink-0" />
                <span
                  class="font-mono text-xs uppercase font-semibold tracking-wide truncate"
                >
                  [{{ userName }} • {{ studentBadgeLabel }}]
                </span>
              </div>
              <span class="font-mono text-xs text-neutral-500 shrink-0">
                #{{ String(index + 1).padStart(2, "0") }}
              </span>
            </div>
            <p
              class="text-sm md:text-base font-normal text-neutral-900 leading-relaxed whitespace-pre-wrap break-words"
            >
              {{ msg.content }}
            </p>
          </article>

          <!-- Official Guru BK Bubble -->
          <article
            v-else-if="isGuruBkMessage(msg.role)"
            class="flex flex-col self-start w-full md:w-11/12 bg-emerald-100 border-2 border-neutral-900 rounded-md p-3.5 md:p-4 text-neutral-900 shadow-brutal-sm"
          >
            <div
              class="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-neutral-900/20"
            >
              <div class="flex items-center gap-1.5 text-emerald-900">
                <Icon name="lucide:badge-check" class="w-4 h-4 shrink-0" />
                <span class="text-xs sm:text-sm font-semibold text-emerald-900">
                  Guru BK • Terverifikasi
                </span>
              </div>
              <span
                class="font-mono text-xs text-emerald-800 font-medium uppercase"
              >
                RESMI
              </span>
            </div>
            <p
              class="text-sm md:text-base font-normal text-neutral-900 leading-relaxed whitespace-pre-wrap break-words"
            >
              {{ msg.content }}
            </p>
          </article>

          <!-- Provisional AI Bubble -->
          <article
            v-else
            class="flex flex-col self-start w-full md:w-11/12 bg-subtle border border-neutral-900 rounded-md p-3.5 md:p-4 text-neutral-900 shadow-brutal-sm"
          >
            <div
              class="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-neutral-300"
            >
              <div
                class="inline-flex items-center gap-1.5 px-2 py-0.5 bg-amber-100 border border-neutral-900 rounded-sm text-amber-900"
              >
                <Icon name="lucide:lightbulb" class="w-3.5 h-3.5 shrink-0" />
                <span
                  class="font-mono text-xs uppercase font-semibold tracking-wide"
                >
                  [ASISTEN AI • SARAN SEMENTARA]
                </span>
              </div>
              <span class="font-mono text-xs text-neutral-500 uppercase">
                SARAN AWAL
              </span>
            </div>

            <div
              class="text-sm md:text-base font-light text-neutral-900 leading-relaxed whitespace-pre-wrap break-words"
            >
              {{ msg.content }}
            </div>

            <div
              class="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-neutral-300 font-mono text-xs"
            >
              <span class="text-neutral-500 uppercase">
                KONSULTASI PENDIDIKAN • DRAF AI
              </span>
              <span
                class="inline-flex items-center gap-1.5 text-emerald-800 font-medium"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-700" />
                Disinkronkan
              </span>
            </div>
          </article>
        </template>

        <!-- Loading Indicator -->
        <div
          v-if="loading"
          class="self-start bg-subtle border border-neutral-900 rounded-md px-4 py-3 shadow-brutal-sm flex items-center gap-2.5"
        >
          <Icon
            name="lucide:loader-2"
            class="w-4 h-4 text-sky-700 animate-spin shrink-0"
          />
          <span class="font-mono text-xs text-neutral-800 uppercase">
            Menyusun saran sementara AI...
          </span>
        </div>

        <div ref="chatEndRef" />
      </section>

      <!-- Sticky Unified Input Bar (Continues Existing Session) -->
      <div
        class="sticky bottom-20 md:bottom-4 z-20 bg-white border border-neutral-900 rounded-md p-2 shadow-brutal-sm"
      >
        <form class="flex items-end gap-2" @submit.prevent="sendMessage">
          <textarea
            ref="textareaRef"
            v-model="userInput"
            rows="1"
            :disabled="loading"
            placeholder="Lanjutkan pertanyaan soal jurusan kuliah, SNBP/SNBT, atau KIP-Kuliah..."
            class="flex-1 min-h-11 max-h-32 bg-canvas border border-neutral-900 rounded-md px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1 resize-none disabled:bg-subtle"
            @keydown.enter.exact.prevent="sendMessage"
            @input="autoResize"
          />

          <button
            type="submit"
            :disabled="!userInput.trim() || loading"
            class="min-h-11 px-3.5 sm:px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white border border-neutral-900 rounded-md text-sm font-medium inline-flex items-center justify-center gap-1.5 shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <Icon name="lucide:send" class="w-4 h-4 shrink-0" />
          </button>
        </form>
      </div>
    </template>
  </div>
</template>
