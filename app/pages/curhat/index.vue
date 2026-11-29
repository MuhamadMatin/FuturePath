<script setup lang="ts">
interface CurhatPromptItem {
  tag: string;
  icon: string;
  tagColorClass: string;
  label: string;
  prompt: string;
}

definePageMeta({ layout: "dashboard", middleware: ["role"] });

useSeoMeta({
  title: "Ruang Curhat AI + Pendampingan Guru BK | FuturePath",
  description:
    "Ruang aman bagi siswa SMA/SMK untuk mencurahkan tekanan akademik, kebingungan masa depan, atau keluhan pribadi dengan respons awal AI dan eskalasi 1-klik ke Guru BK resmi sekolah.",
  ogTitle: "Ruang Curhat Aman AI + Guru BK - FuturePath",
  ogDescription:
    "Curhat secara privat dengan respons empatik sementara AI yang terhubung langsung ke Guru BK sekolah.",
  ogUrl: "/curhat",
  robots: "noindex, nofollow",
});

const {
  messages,
  userInput,
  loading,
  textareaRef,
  consultationId,
  sessionStatus,
  isAiPaused,
  sessionUrgency,
  escalatedToBk,
  escalating,
  escalationMessage,
  sendMessage,
  escalateToBk,
  autoResize,
} = useAIConsultation("/api/curhat/chat");

const { userName } = useGetUsername();
const { educations, fetchProfile } = useProfile();

const chatEndRef = ref<HTMLElement>();
const bkNoticeVisible = ref(false);
const activeConsultationId = useState<string | null>(
  "active-consultation-id",
  () => null,
);
const consultationEscalationTrigger = useState<number>(
  "consultation-escalation-trigger",
  () => 0,
);

const curhatPrompts: CurhatPromptItem[] = [
  {
    tag: "[AKADEMIK]",
    icon: "lucide:book-open",
    tagColorClass: "text-sky-700",
    label: "Tertekan tugas & ujian",
    prompt:
      "Saya merasa kewalahan dan tertekan menghadapi tumpukan tugas sekolah serta persiapan ujian akhir.",
  },
  {
    tag: "[MASA DEPAN]",
    icon: "lucide:compass",
    tagColorClass: "text-amber-800",
    label: "Cemas bingung setelah lulus",
    prompt:
      "Saya merasa cemas karena teman-teman sudah punya rencana setelah lulus, sementara saya masih bingung.",
  },
  {
    tag: "[KELUARGA]",
    icon: "lucide:users",
    tagColorClass: "text-emerald-800",
    label: "Beda pendapat dengan orang tua",
    prompt:
      "Pilihan jurusan atau rencana saya setelah lulus berbeda dengan harapan orang tua, saya bingung cara menyampaikannya.",
  },
  {
    tag: "[SEMANGAT]",
    icon: "lucide:heart",
    tagColorClass: "text-rose-700",
    label: "Lelah mental & hilang motivasi",
    prompt:
      "Akhir-akhir ini saya merasa sangat lelah secara mental dan kehilangan semangat belajar di sekolah.",
  },
];

const studentBadgeLabel = computed(() => {
  const major = educations.value[0]?.major;
  return major ? `SISWA ${major.toUpperCase()}` : "SISWA AKTIF";
});

const activeSessionLabel = computed(() => {
  if (consultationId.value) {
    return `SESI #${consultationId.value.slice(0, 6).toUpperCase()} • RUANG CURHAT`;
  }
  return "RUANG CURHAT AI + BK";
});

const statusChip = computed(() => {
  if (isAiPaused.value || sessionStatus.value === "bk_takeover") {
    return {
      label: "DIAMBIL ALIH GURU BK",
      classes: "bg-emerald-100 text-emerald-950 border-neutral-900",
      dotClass: "bg-emerald-700 animate-pulse",
    };
  }
  if (sessionStatus.value === "verified_bk") {
    return {
      label: "DIVERIFIKASI GURU BK",
      classes: "bg-emerald-100 text-emerald-950 border-neutral-900",
      dotClass: "bg-emerald-700",
    };
  }
  if (sessionStatus.value === "pending_bk" || escalatedToBk.value) {
    return {
      label:
        sessionUrgency.value === "high"
          ? "PRIORITAS • MENUNGGU BK"
          : "MENUNGGU TINJAUAN BK",
      classes: "bg-amber-100 text-amber-950 border-neutral-900",
      dotClass: "bg-amber-700 animate-pulse",
    };
  }
  return {
    label: "DRAF AI • RUANG AMAN",
    classes: "bg-subtle text-neutral-900 border-neutral-900",
    dotClass: "bg-sky-600",
  };
});

function isGuruBkMessage(role: string): boolean {
  return role === "guru_bk";
}

async function handleRequestBk() {
  const result = await escalateToBk(
    "Permintaan pendampingan langsung dari Ruang Curhat siswa.",
  );
  if (result.message) {
    bkNoticeVisible.value = true;
  }
}

function handleDraftPrompt(prompt: string) {
  if (loading.value) return;
  userInput.value = prompt;
  nextTick(() => {
    if (textareaRef.value) {
      textareaRef.value.dispatchEvent(new Event("input"));
      textareaRef.value.focus();
    }
  });
}

watch(
  consultationId,
  (id) => {
    activeConsultationId.value = id;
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

watch(
  () => messages.value.length,
  () => {
    nextTick(() => {
      chatEndRef.value?.scrollIntoView({ behavior: "smooth", block: "end" });
    });
  },
);

onMounted(() => {
  if (educations.value.length === 0) {
    fetchProfile();
  }
});

onBeforeUnmount(() => {
  activeConsultationId.value = null;
});
</script>

<template>
  <div
    class="w-full md:max-w-2xl lg:max-w-3xl mx-auto flex flex-col gap-4 min-w-0"
  >
    <!-- Mobile Session Header & 1-Click BK Escalation -->
    <header
      class="flex flex-col gap-2.5 pb-3 border-b border-neutral-900 md:hidden"
    >
      <div class="flex items-center justify-between gap-2.5 min-w-0">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-700 shrink-0" />
          <h1
            class="font-mono text-xs font-semibold tracking-wider text-neutral-900 uppercase truncate"
          >
            {{ activeSessionLabel }}
          </h1>
        </div>

        <NuxtLink
          to="/career/consultant/history"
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
          :class="[
            'inline-flex items-center justify-center sm:justify-start gap-1.5 min-h-11 px-3 py-1.5 border rounded-md shadow-brutal-sm',
            statusChip.classes,
          ]"
        >
          <span :class="['w-2 h-2 rounded-full shrink-0', statusChip.dotClass]" />
          <span
            class="font-mono text-xs font-semibold uppercase tracking-wider"
          >
            {{ statusChip.label }}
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

    <!-- Permanent Calm Guardrail Reminder (PRD Section 2.2 & 3.2 Ruang Curhat) -->
    <aside
      aria-label="Peringatan etika Ruang Curhat AI"
      class="bg-amber-50 border border-neutral-900 rounded-md px-3.5 py-2.5 flex items-start gap-2.5"
    >
      <Icon
        name="lucide:shield-alert"
        class="w-4 h-4 text-amber-900 shrink-0 mt-0.5"
      />
      <p class="text-xs text-amber-950 leading-relaxed">
        <strong class="font-mono uppercase font-semibold">
          Saran Sementara AI:
        </strong>
        Ruang ini membantu mengurai ceritamu secara tenang dan tidak menggantikan
        diagnosis medis maupun konseling resmi. Keputusan &amp; pendampingan
        akhir tetap bersama <strong>Guru BK sekolahmu</strong>. Darurat: hubungi
        <strong>SAPA 129</strong>.
      </p>
    </aside>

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
          Pesan yang kamu kirim akan langsung diterima oleh Guru BK sekolahmu
          tanpa balasan otomatis AI. Kamu tetap bisa menulis lanjutan ceritamu
          di bawah.
        </p>
      </div>
    </div>

    <!-- Inline Guru BK Escalation Feedback Banner -->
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

    <!-- STATE 1: CALM INITIAL HERO (Light Zen Neo-Brutalism) -->
    <section
      v-if="messages.length === 0"
      class="pt-6 pb-6 md:pt-14 lg:pt-20 flex flex-col items-center space-y-6 min-w-0"
      aria-label="Mulai Ruang Curhat AI + BK"
    >
      <div class="text-center space-y-2 max-w-xl px-2">
        <p
          class="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-emerald-900 bg-emerald-50 border border-neutral-900 rounded-sm px-2.5 py-1"
        >
          <Icon name="lucide:lock" class="w-3.5 h-3.5" />
          <span>Ruang Aman &amp; Privat • Halo {{ userName }}</span>
        </p>
        <h2
          class="text-2xl sm:text-3xl md:text-4xl font-light tracking-tight text-neutral-900 leading-snug"
        >
          Ada yang sedang membebani pikiranmu hari ini?
        </h2>
        <p class="text-sm font-light text-neutral-600 leading-relaxed">
          Ceritakan dengan nyaman tanpa takut dihakimi. Kamu bisa meminta
          pendampingan langsung dari Guru BK kapan saja.
        </p>
      </div>

      <!-- Centered Light Input Box -->
      <div
        class="w-full bg-white border border-neutral-900 rounded-md p-2.5 sm:p-3 shadow-brutal-sm"
      >
        <form class="flex items-end gap-2" @submit.prevent="sendMessage">
          <textarea
            ref="textareaRef"
            v-model="userInput"
            rows="1"
            :disabled="loading"
            placeholder="Ceritakan apa yang sedang kamu rasakan atau pikirkan..."
            class="flex-1 min-h-11 max-h-36 bg-transparent px-2 py-2.5 text-sm md:text-base font-normal text-neutral-900 placeholder:text-neutral-500 focus:outline-none resize-none disabled:opacity-60"
            @keydown.enter.exact.prevent="sendMessage"
            @input="autoResize"
          />

          <button
            type="submit"
            :disabled="!userInput.trim() || loading"
            class="min-h-11 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white border border-neutral-900 rounded-md text-sm font-medium inline-flex items-center justify-center gap-1.5 shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <Icon name="lucide:send" class="w-4 h-4 shrink-0" />
          </button>
        </form>
      </div>

      <!-- Prompt Starters Below Input -->
      <div
        class="w-full flex flex-col gap-2 min-w-0"
        aria-label="Topik pembuka Ruang Curhat"
      >
        <div
          class="flex items-center justify-between gap-2 font-mono text-xs text-neutral-500 uppercase"
        >
          <span>CONTOH TOPIK CURHAT</span>
          <span class="hidden sm:inline">KLIK UNTUK ISI KE DRAF</span>
        </div>

        <div
          class="flex items-center gap-2 overflow-x-auto pb-1.5 md:flex-wrap md:justify-center md:overflow-visible"
        >
          <button
            v-for="item in curhatPrompts"
            :key="item.prompt"
            type="button"
            :disabled="loading"
            class="shrink-0 min-h-11 px-3 py-2 bg-white hover:bg-subtle border border-neutral-900 rounded-md text-left inline-flex items-center gap-1.5 shadow-brutal-sm whitespace-nowrap active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100 disabled:opacity-50 disabled:cursor-not-allowed"
            @click="handleDraftPrompt(item.prompt)"
          >
            <Icon :name="item.icon" class="w-4 h-4 text-neutral-600 shrink-0" />
            <span
              :class="[
                'font-mono text-xs font-semibold uppercase',
                item.tagColorClass,
              ]"
            >
              {{ item.tag }}
            </span>
            <span class="text-xs text-neutral-900">
              {{ item.label }}
            </span>
          </button>
        </div>
      </div>
    </section>

    <!-- STATE 2: ACTIVE CURHAT STREAM + STICKY BOTTOM INPUT -->
    <template v-else>
      <section class="flex flex-col gap-4" aria-label="Percakapan Ruang Curhat">
        <template v-for="(msg, index) in messages" :key="msg.id || index">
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
                  Guru BK • Pesan Resmi Terverifikasi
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
                DUKUNGAN AWAL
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
                RUANG CURHAT • {{ statusChip.label }}
              </span>
              <button
                v-if="!escalatedToBk"
                type="button"
                :disabled="escalating"
                class="inline-flex items-center gap-1 text-emerald-900 hover:underline underline-offset-2 font-semibold uppercase"
                @click="handleRequestBk"
              >
                <Icon name="lucide:user-check" class="w-3.5 h-3.5" />
                <span>Minta Validasi Guru BK</span>
              </button>
              <span
                v-else
                class="inline-flex items-center gap-1.5 text-emerald-800 font-medium"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-700" />
                Terhubung ke Guru BK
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
            {{
              isAiPaused
                ? "Mengirim pesan ke Guru BK..."
                : "Menyusun respons empatik sementara AI..."
            }}
          </span>
        </div>

        <div ref="chatEndRef" />
      </section>

      <!-- Sticky Input Bar -->
      <div
        class="sticky bottom-20 md:bottom-4 z-20 bg-white border border-neutral-900 rounded-md p-2 shadow-brutal-sm"
      >
        <form class="flex items-end gap-2" @submit.prevent="sendMessage">
          <textarea
            ref="textareaRef"
            v-model="userInput"
            rows="1"
            :disabled="loading"
            :placeholder="
              isAiPaused
                ? 'Tulis balasan langsung untuk Guru BK...'
                : 'Lanjutkan ceritamu di sini dengan tenang...'
            "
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
