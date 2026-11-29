<script setup lang="ts">
import type { RealtimeChannel } from "@supabase/supabase-js";
import type { Database } from "~/types/database.types";

interface ReviewConsultation {
  id: string;
  user_id: string;
  assigned_bk_id: string | null;
  title: string;
  status: string;
  session_type: string;
  urgency: string;
  topic_category: string | null;
  ai_summary: string[];
  ai_suggested_action: string | null;
  is_ai_paused: boolean;
  escalated_at: string | null;
  created_at: string;
  updated_at: string | null;
}

interface ReviewMessage {
  id: string;
  role: string;
  content: string;
  sender_id: string | null;
  is_temporary_advice: boolean;
  verification_status: string;
  created_at: string;
}

interface ReviewDecision {
  id: string;
  bk_user_id: string;
  counselor_name: string;
  decision_type: string;
  priority_override: string | null;
  category_tag: string | null;
  official_note: string | null;
  created_at: string;
}

interface ReviewStudent {
  id: string;
  full_name: string;
  username: string | null;
  birth_date: string | null;
  educations: Array<{
    id: string;
    major: string;
    start_year: number;
    end_year: number | null;
    institution_name: string | null;
    institution_type: string | null;
  }>;
  skills: Array<{
    id: string;
    name: string;
    category: string | null;
    proficiency_level: string | null;
  }>;
  recent_interviews: Array<{
    id: string;
    overall_score: number;
    summary_feedback: string;
    created_at: string;
  }>;
}

interface ReviewDetailResponse {
  consultation: ReviewConsultation;
  student: ReviewStudent;
  latestAiAdvice: ReviewMessage | null;
  messages: ReviewMessage[];
  decisions: ReviewDecision[];
}

definePageMeta({
  layout: "bk",
  middleware: ["role"],
  allowedRoles: ["teacher", "head_teacher", "admin", "super_admin"],
});

useSeoMeta({
  title: "Detail Tinjauan & Keputusan Guru BK | FuturePath",
  description:
    "Layar audit saran sementara AI dan pengambilan keputusan resmi Guru BK FuturePath.",
  robots: "noindex, nofollow",
});

const route = useRoute();
const consultationId = computed(() => String(route.params.id || ""));
const { authFetch } = useAuthFetch();
const supabase = useSupabaseClient<Database>();

const loading = ref(true);
const submitting = ref(false);
const sendingReply = ref(false);
const errorMsg = ref<string | null>(null);
const actionSuccess = ref<string | null>(null);
const actionError = ref<string | null>(null);
const activeMobileTab = ref<"audit" | "decision">("audit");

const detail = ref<ReviewDetailResponse | null>(null);
const officialNote = ref("");
const priorityOverride = ref<"low" | "medium" | "high">("medium");
const categoryTag = ref("karir");
const directReplyInput = ref("");
const transcriptEndRef = ref<HTMLElement>();

let realtimeChannel: RealtimeChannel | null = null;

const consultation = computed(() => detail.value?.consultation || null);
const student = computed(() => detail.value?.student || null);
const messages = computed(() => detail.value?.messages || []);
const decisions = computed(() => detail.value?.decisions || []);
const latestAiAdvice = computed(() => detail.value?.latestAiAdvice || null);

const isAiPaused = computed(() =>
  Boolean(
    consultation.value?.is_ai_paused ||
      consultation.value?.status === "bk_takeover",
  ),
);

const statusBadge = computed(() => {
  const status = consultation.value?.status;
  if (status === "bk_takeover" || consultation.value?.is_ai_paused) {
    return {
      label: "DIAMBIL ALIH BK • AI DIJEDA",
      classes: "bg-sky-100 text-sky-950 border-neutral-900",
    };
  }
  if (status === "verified_bk") {
    return {
      label: "DIVERIFIKASI GURU BK",
      classes: "bg-emerald-100 text-emerald-950 border-neutral-900",
    };
  }
  if (status === "completed") {
    return {
      label: "SESI SELESAI",
      classes: "bg-subtle text-neutral-700 border-neutral-900",
    };
  }
  if (status === "pending_bk") {
    return {
      label: "MENUNGGU TINJAUAN BK",
      classes: "bg-amber-100 text-amber-950 border-neutral-900",
    };
  }
  return {
    label: "DRAF AI",
    classes: "bg-white text-neutral-700 border-neutral-900",
  };
});

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDecisionLabel(type: string): string {
  const map: Record<string, string> = {
    verify_ai: "Verifikasi Saran AI",
    correct_advice: "Koreksi & Catatan Resmi",
    takeover: "Ambil Alih Sesi (Pause AI)",
    close: "Sesi Ditutup",
  };
  return map[type] || type;
}

async function fetchDetail() {
  loading.value = true;
  errorMsg.value = null;
  try {
    const data = await authFetch<ReviewDetailResponse>(
      `/api/bk/consultations/${consultationId.value}`,
    );
    detail.value = data;
    const rawUrgency = data.consultation.urgency;
    priorityOverride.value =
      rawUrgency === "high" || rawUrgency === "low" ? rawUrgency : "medium";
    categoryTag.value =
      data.consultation.topic_category ||
      (data.consultation.session_type === "curhat"
        ? "emosional"
        : data.consultation.session_type === "pendidikan"
          ? "pendidikan"
          : "karir");
  } catch (err: unknown) {
    console.error("[BK Review] Failed to load case detail:", err);
    errorMsg.value =
      "Kasus konsultasi tidak ditemukan atau Anda tidak memiliki akses.";
  } finally {
    loading.value = false;
  }
}

async function submitDecision(
  decisionType: "verify_ai" | "correct_advice" | "takeover" | "close",
) {
  actionError.value = null;
  actionSuccess.value = null;

  if (decisionType === "correct_advice" && !officialNote.value.trim()) {
    actionError.value =
      "Tuliskan catatan resmi atau koreksi untuk siswa sebelum memilih Koreksi Saran.";
    return;
  }

  submitting.value = true;
  try {
    await authFetch(`/api/bk/consultations/${consultationId.value}/decision`, {
      method: "POST",
      body: {
        decisionType,
        officialNote: officialNote.value.trim(),
        priorityOverride: priorityOverride.value,
        categoryTag: categoryTag.value,
      },
    });

    const successLabels: Record<string, string> = {
      verify_ai:
        "Saran AI berhasil diverifikasi dan status sesi diperbarui menjadi Diverifikasi BK.",
      correct_advice:
        "Koreksi & catatan resmi Guru BK berhasil dikirim ke ruang percakapan siswa.",
      takeover:
        "Sesi berhasil diambil alih! AI kini dijeda (is_ai_paused = true) dan Anda dapat membalas langsung di transkrip.",
      close: "Sesi berhasil ditutup dan dicatat pada arsip keputusan BK.",
    };

    actionSuccess.value = successLabels[decisionType] || "Keputusan tersimpan.";
    officialNote.value = "";
    await fetchDetail();
  } catch (err: unknown) {
    console.error("[BK Review] Decision submit error:", err);
    actionError.value =
      "Gagal menyimpan keputusan Guru BK. Periksa kembali isian Anda dan coba lagi.";
  } finally {
    submitting.value = false;
  }
}

async function sendDirectBkReply() {
  const text = directReplyInput.value.trim();
  if (!text || sendingReply.value) return;

  sendingReply.value = true;
  actionError.value = null;
  try {
    const res = await authFetch<{ message: ReviewMessage | null }>(
      `/api/bk/consultations/${consultationId.value}/decision`,
      {
        method: "POST",
        body: {
          decisionType: "send_message",
          officialNote: text,
        },
      },
    );

    directReplyInput.value = "";
    if (res?.message && detail.value) {
      const exists = detail.value.messages.some(
        (m) => m.id === res.message?.id,
      );
      if (!exists) {
        detail.value.messages.push(res.message);
      }
    }
    nextTick(() => {
      transcriptEndRef.value?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    });
  } catch (err: unknown) {
    console.error("[BK Review] Failed to send direct reply:", err);
    actionError.value = "Gagal mengirim balasan resmi Guru BK.";
  } finally {
    sendingReply.value = false;
  }
}

function subscribeRealtime() {
  if (!import.meta.client || !consultationId.value) return;
  if (realtimeChannel) {
    void supabase.removeChannel(realtimeChannel);
  }

  realtimeChannel = supabase
    .channel(`bk-review-${consultationId.value}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "consultation_messages",
        filter: `consultation_id=eq.${consultationId.value}`,
      },
      (payload) => {
        const msg = payload.new as ReviewMessage;
        if (!msg?.id || !detail.value) return;
        const exists = detail.value.messages.some((m) => m.id === msg.id);
        if (!exists) {
          detail.value.messages.push(msg);
          nextTick(() => {
            transcriptEndRef.value?.scrollIntoView({
              behavior: "smooth",
              block: "end",
            });
          });
        }
      },
    )
    .subscribe();
}

onMounted(async () => {
  await fetchDetail();
  subscribeRealtime();
});

onBeforeUnmount(() => {
  if (realtimeChannel) {
    void supabase.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }
});
</script>

<template>
  <div class="space-y-5">
    <!-- Top Back Bar -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <NuxtLink
        to="/bk/dashboard"
        class="inline-flex items-center gap-2 min-h-11 px-3.5 py-2 bg-white hover:bg-subtle text-neutral-900 font-mono text-xs font-semibold uppercase border border-neutral-900 rounded-md shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
      >
        <Icon name="lucide:arrow-left" class="w-4 h-4 shrink-0" />
        <span>Kembali ke Antrean</span>
      </NuxtLink>

      <span
        v-if="consultation"
        :class="[
          'px-3 py-1.5 border rounded-sm font-mono text-xs font-semibold uppercase',
          statusBadge.classes,
        ]"
      >
        {{ statusBadge.label }}
      </span>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="space-y-4">
      <div
        class="h-24 bg-white border border-neutral-900 rounded-md animate-pulse"
      />
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div
          class="lg:col-span-7 h-96 bg-white border border-neutral-900 rounded-md animate-pulse"
        />
        <div
          class="lg:col-span-5 h-96 bg-white border border-neutral-900 rounded-md animate-pulse"
        />
      </div>
    </div>

    <!-- Error -->
    <div
      v-else-if="errorMsg || !consultation || !student"
      class="bg-rose-50 border border-neutral-900 rounded-md p-6 text-center space-y-3"
    >
      <Icon name="lucide:alert-circle" class="w-8 h-8 text-rose-800 mx-auto" />
      <p class="text-sm font-medium text-rose-950">
        {{ errorMsg || "Data kasus tidak tersedia." }}
      </p>
      <NuxtLink
        to="/bk/dashboard"
        class="inline-flex items-center gap-2 min-h-11 px-4 py-2 bg-white border border-neutral-900 rounded-md text-xs font-mono uppercase"
      >
        Kembali ke Antrean BK
      </NuxtLink>
    </div>

    <template v-else>
      <!-- Student Context Header Card -->
      <section
        class="bg-white border border-neutral-900 rounded-md p-4 md:p-5 shadow-brutal-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div class="space-y-1 min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-lg md:text-xl font-semibold text-neutral-900">
              {{ student.full_name }}
            </h1>
            <span
              v-if="student.username"
              class="font-mono text-xs text-neutral-500"
            >
              @{{ student.username }}
            </span>
            <span
              v-if="consultation.urgency === 'high'"
              class="px-2 py-0.5 bg-rose-100 text-rose-900 border border-neutral-900 rounded-sm font-mono text-xs font-semibold uppercase"
            >
              URGENT • PRIORITAS TINGGI
            </span>
          </div>
          <p class="text-sm font-medium text-neutral-800">
            {{ consultation.title }}
          </p>
          <p class="font-mono text-xs text-neutral-500 uppercase">
            Layanan: {{ consultation.session_type }} • Dimulai:
            {{ formatDateTime(consultation.created_at) }}
            <span v-if="student.educations[0]">
              • {{ student.educations[0].major }}
              <span v-if="student.educations[0].institution_name">
                ({{ student.educations[0].institution_name }})
              </span>
            </span>
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <span
            v-for="skill in student.skills.slice(0, 3)"
            :key="skill.id"
            class="px-2 py-1 bg-subtle border border-neutral-900 rounded-sm font-mono text-xs text-neutral-900"
          >
            {{ skill.name }}
          </span>
        </div>
      </section>

      <!-- Mobile & Tablet Tab Switcher (<1024px) -->
      <div class="grid grid-cols-2 gap-2 lg:hidden">
        <button
          type="button"
          :class="[
            'min-h-11 px-3 py-2 border border-neutral-900 rounded-md font-mono text-xs font-semibold uppercase transition-all',
            activeMobileTab === 'audit'
              ? 'bg-sky-600 text-white shadow-brutal-sm'
              : 'bg-white text-neutral-900 hover:bg-subtle',
          ]"
          @click="activeMobileTab = 'audit'"
        >
          1. Audit &amp; Transkrip
        </button>
        <button
          type="button"
          :class="[
            'min-h-11 px-3 py-2 border border-neutral-900 rounded-md font-mono text-xs font-semibold uppercase transition-all',
            activeMobileTab === 'decision'
              ? 'bg-sky-600 text-white shadow-brutal-sm'
              : 'bg-white text-neutral-900 hover:bg-subtle',
          ]"
          @click="activeMobileTab = 'decision'"
        >
          2. Keputusan BK
        </button>
      </div>

      <!-- Main Split-Screen Workspace -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- LEFT COLUMN: Summary, Isolated AI Draft, & Full Transcript -->
        <div
          :class="[
            'lg:col-span-7 space-y-5',
            activeMobileTab === 'audit' ? 'block' : 'hidden lg:block',
          ]"
        >
          <!-- 1. AI Executive Summary Points -->
          <section
            class="bg-white border border-neutral-900 rounded-md p-4 md:p-5 shadow-brutal-sm space-y-3"
          >
            <div
              class="flex items-center justify-between gap-2 border-b border-neutral-300 pb-2.5"
            >
              <h2 class="text-sm font-semibold text-neutral-900 flex items-center gap-2">
                <Icon name="lucide:clipboard-list" class="w-4 h-4 text-sky-700" />
                <span>Ringkasan Masalah &amp; Profil Siswa</span>
              </h2>
              <span class="font-mono text-xs text-neutral-500 uppercase">
                CONTEXT GROUNDING
              </span>
            </div>

            <ul
              v-if="consultation.ai_summary.length > 0"
              class="space-y-2 text-sm text-neutral-800"
            >
              <li
                v-for="(point, idx) in consultation.ai_summary"
                :key="idx"
                class="flex items-start gap-2.5"
              >
                <span
                  class="px-1.5 py-0.5 bg-sky-50 border border-neutral-900 rounded-sm font-mono text-xs font-semibold text-sky-800 shrink-0"
                >
                  {{ String(idx + 1).padStart(2, "0") }}
                </span>
                <span class="leading-relaxed">{{ point }}</span>
              </li>
            </ul>
            <p v-else class="text-sm font-light text-neutral-600">
              Belum ada poin ringkasan terstruktur dari AI. Baca transkrip penuh
              di bawah untuk menelaah detail percakapan siswa.
            </p>

            <!-- Recent Interview Readiness Snapshot -->
            <div
              v-if="student.recent_interviews.length > 0"
              class="pt-3 border-t border-neutral-300 flex flex-wrap items-center gap-2 text-xs"
            >
              <span class="font-mono uppercase text-neutral-500">
                Skor Wawancara Terakhir:
              </span>
              <span
                class="px-2 py-0.5 bg-emerald-50 text-emerald-900 border border-neutral-900 rounded-sm font-mono font-semibold"
              >
                {{ student.recent_interviews[0]?.overall_score }} / 100
              </span>
            </div>
          </section>

          <!-- 2. ISOLATED PROVISIONAL AI ADVICE BOX (Mandatory Guardrail per PRD & AGENTS.md) -->
          <section
            aria-label="Saran Sementara AI Belum Diverifikasi"
            class="bg-amber-50 border-2 border-neutral-900 rounded-md p-4 md:p-5 shadow-brutal-sm space-y-3"
          >
            <div
              class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-amber-900/20"
            >
              <span
                class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-200 border border-neutral-900 rounded-sm font-mono text-xs font-bold uppercase text-amber-950"
              >
                <Icon name="lucide:alert-triangle" class="w-3.5 h-3.5" />
                <span>SARAN SEMENTARA AI • BELUM DIVERIFIKASI</span>
              </span>
              <span class="font-mono text-xs uppercase text-amber-900">
                PROVISIONAL
              </span>
            </div>

            <div v-if="consultation.ai_suggested_action" class="space-y-1">
              <p class="font-mono text-xs uppercase text-amber-900 font-semibold">
                Usulan Tindak Lanjut untuk Guru BK:
              </p>
              <p class="text-sm font-medium text-neutral-900 leading-relaxed">
                {{ consultation.ai_suggested_action }}
              </p>
            </div>

            <div
              v-if="latestAiAdvice"
              class="p-3 bg-white border border-neutral-900 rounded-sm space-y-1"
            >
              <p class="font-mono text-xs uppercase text-neutral-500">
                Tanggapan AI Terakhir ke Siswa:
              </p>
              <p
                class="text-xs sm:text-sm font-light text-neutral-900 leading-relaxed whitespace-pre-wrap"
              >
                {{ latestAiAdvice.content }}
              </p>
            </div>

            <p class="font-mono text-xs text-amber-950 flex items-center gap-1.5">
              <Icon name="lucide:shield-check" class="w-3.5 h-3.5 shrink-0" />
              <span>
                Kotak ini terisolasi dari keputusan akhir. Gunakan panel Keputusan
                Guru BK untuk memverifikasi atau mengoreksi saran.
              </span>
            </p>
          </section>

          <!-- 3. Full Conversation Transcript + Direct Live Reply (when Takeover Active) -->
          <section
            class="bg-white border border-neutral-900 rounded-md p-4 md:p-5 shadow-brutal-sm space-y-4"
          >
            <div
              class="flex items-center justify-between border-b border-neutral-300 pb-2.5"
            >
              <h2 class="text-sm font-semibold text-neutral-900 flex items-center gap-2">
                <Icon name="lucide:messages-square" class="w-4 h-4 text-neutral-700" />
                <span>Transkrip Percakapan Penuh</span>
              </h2>
              <span class="font-mono text-xs text-neutral-500 uppercase">
                {{ messages.length }} PESAN
              </span>
            </div>

            <div class="flex flex-col gap-3 max-h-96 overflow-y-auto pr-1">
              <article
                v-for="msg in messages"
                :key="msg.id"
                :class="[
                  'rounded-md p-3.5 border text-sm space-y-1.5',
                  msg.role === 'user'
                    ? 'self-end w-11/12 bg-sky-100 border-neutral-900'
                    : msg.role === 'guru_bk'
                      ? 'self-start w-11/12 bg-emerald-100 border-2 border-neutral-900'
                      : 'self-start w-11/12 bg-subtle border-neutral-900',
                ]"
              >
                <div
                  class="flex items-center justify-between gap-2 font-mono text-xs"
                >
                  <span
                    :class="[
                      'font-semibold uppercase',
                      msg.role === 'user'
                        ? 'text-sky-900'
                        : msg.role === 'guru_bk'
                          ? 'text-emerald-950'
                          : 'text-amber-900',
                    ]"
                  >
                    {{
                      msg.role === "user"
                        ? `${student.full_name} (SISWA)`
                        : msg.role === "guru_bk"
                          ? "GURU BK • PESAN RESMI"
                          : "[ASISTEN AI • SARAN SEMENTARA]"
                    }}
                  </span>
                  <span class="text-neutral-500">
                    {{ formatDateTime(msg.created_at) }}
                  </span>
                </div>
                <p
                  class="text-neutral-900 leading-relaxed whitespace-pre-wrap break-words"
                >
                  {{ msg.content }}
                </p>
              </article>
              <div ref="transcriptEndRef" />
            </div>

            <!-- Live Direct Chat Form when Guru BK Took Over (`is_ai_paused`) -->
            <form
              v-if="isAiPaused && consultation.status !== 'completed'"
              class="pt-3 border-t border-neutral-900 space-y-2"
              @submit.prevent="sendDirectBkReply"
            >
              <p
                class="font-mono text-xs font-semibold uppercase text-emerald-900 flex items-center gap-1.5"
              >
                <span class="w-2 h-2 rounded-full bg-emerald-700 animate-pulse" />
                <span>Mode Takeover Aktif — Balas Langsung ke Siswa</span>
              </p>
              <div class="flex items-end gap-2">
                <textarea
                  v-model="directReplyInput"
                  rows="2"
                  :disabled="sendingReply"
                  placeholder="Tulis pesan resmi Guru BK untuk siswa..."
                  class="flex-1 bg-canvas border border-neutral-900 rounded-md px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-sky-600 resize-none"
                  @keydown.enter.exact.prevent="sendDirectBkReply"
                />
                <button
                  type="submit"
                  :disabled="!directReplyInput.trim() || sendingReply"
                  class="min-h-11 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white border border-neutral-900 rounded-md font-mono text-xs font-semibold uppercase shadow-brutal-sm disabled:opacity-40 shrink-0 inline-flex items-center gap-1.5"
                >
                  <Icon
                    :name="sendingReply ? 'lucide:loader-2' : 'lucide:send'"
                    :class="['w-4 h-4', sendingReply ? 'animate-spin' : '']"
                  />
                  <span>Kirim</span>
                </button>
              </div>
            </form>
          </section>
        </div>

        <!-- RIGHT COLUMN: Official Guru BK Decision Sheet -->
        <div
          :class="[
            'lg:col-span-5 space-y-5',
            activeMobileTab === 'decision' ? 'block' : 'hidden lg:block',
          ]"
        >
          <section
            class="bg-white border-2 border-neutral-900 rounded-md p-4 md:p-5 shadow-brutal space-y-4"
          >
            <div
              class="flex items-center justify-between border-b border-neutral-900 pb-3"
            >
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-sky-600" />
                <h2 class="font-mono text-xs font-bold uppercase tracking-wider text-neutral-900">
                  OTORITAS FINAL KONSELOR
                </h2>
              </div>
              <span class="font-mono text-xs uppercase text-neutral-500">
                KEPUTUSAN BK
              </span>
            </div>

            <!-- Feedback Alerts -->
            <div
              v-if="actionSuccess"
              role="status"
              class="p-3 bg-emerald-50 border border-neutral-900 rounded-md text-xs sm:text-sm text-emerald-950 flex items-start gap-2"
            >
              <Icon
                name="lucide:check-circle-2"
                class="w-4 h-4 text-emerald-800 shrink-0 mt-0.5"
              />
              <span>{{ actionSuccess }}</span>
            </div>

            <div
              v-if="actionError"
              role="alert"
              class="p-3 bg-rose-50 border border-neutral-900 rounded-md text-xs sm:text-sm text-rose-950 flex items-start gap-2"
            >
              <Icon
                name="lucide:alert-circle"
                class="w-4 h-4 text-rose-800 shrink-0 mt-0.5"
              />
              <span>{{ actionError }}</span>
            </div>

            <!-- Priority & Category Controls -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="space-y-1">
                <label
                  for="bk-priority"
                  class="block font-mono text-xs font-semibold uppercase text-neutral-700"
                >
                  Prioritas Kasus
                </label>
                <select
                  id="bk-priority"
                  v-model="priorityOverride"
                  :disabled="submitting"
                  class="w-full min-h-11 px-3 py-2 bg-canvas border border-neutral-900 rounded-md text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  <option value="low">Rendah (Low)</option>
                  <option value="medium">Sedang (Medium)</option>
                  <option value="high">Tinggi / Urgent</option>
                </select>
              </div>

              <div class="space-y-1">
                <label
                  for="bk-category"
                  class="block font-mono text-xs font-semibold uppercase text-neutral-700"
                >
                  Kategori Kasus
                </label>
                <select
                  id="bk-category"
                  v-model="categoryTag"
                  :disabled="submitting"
                  class="w-full min-h-11 px-3 py-2 bg-canvas border border-neutral-900 rounded-md text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  <option value="karir">Karir &amp; Vokasi</option>
                  <option value="pendidikan">Pendidikan &amp; Kuliah</option>
                  <option value="emosional">Emosional / Curhat</option>
                  <option value="akademik">Akademik Sekolah</option>
                </select>
              </div>
            </div>

            <!-- Official Note Textarea -->
            <div class="space-y-1.5">
              <label
                for="bk-official-note"
                class="block font-mono text-xs font-semibold uppercase text-neutral-900"
              >
                Catatan Resmi &amp; Arahan Guru BK
              </label>
              <textarea
                id="bk-official-note"
                v-model="officialNote"
                rows="5"
                :disabled="submitting"
                placeholder="Tulis arahan resmi, koreksi saran AI, atau undangan konseling tatap muka yang akan tampil di ruang percakapan siswa..."
                class="w-full p-3 bg-canvas border border-neutral-900 rounded-md text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-sky-600 leading-relaxed"
              />
            </div>

            <!-- 4 Official BK Decision Actions -->
            <div class="space-y-2.5 pt-1">
              <button
                type="button"
                :disabled="submitting"
                class="w-full min-h-11 px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white border border-neutral-900 rounded-md text-sm font-medium shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50"
                @click="submitDecision('takeover')"
              >
                <Icon name="lucide:hand" class="w-4 h-4 shrink-0" />
                <span>Ambil Alih Sesi (Pause AI)</span>
              </button>

              <button
                type="button"
                :disabled="submitting"
                class="w-full min-h-11 px-4 py-2.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-950 border border-neutral-900 rounded-md text-sm font-medium shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50"
                @click="submitDecision('verify_ai')"
              >
                <Icon name="lucide:check-circle-2" class="w-4 h-4 shrink-0" />
                <span>Verifikasi Saran AI</span>
              </button>

              <button
                type="button"
                :disabled="submitting"
                class="w-full min-h-11 px-4 py-2.5 bg-white hover:bg-subtle text-neutral-900 border border-neutral-900 rounded-md text-sm font-medium shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50"
                @click="submitDecision('correct_advice')"
              >
                <Icon name="lucide:edit-3" class="w-4 h-4 shrink-0" />
                <span>Koreksi &amp; Kirim Catatan Resmi</span>
              </button>

              <button
                type="button"
                :disabled="submitting"
                class="w-full min-h-11 px-4 py-2 bg-subtle hover:bg-canvas text-neutral-800 border border-neutral-900 rounded-md font-mono text-xs font-semibold uppercase transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
                @click="submitDecision('close')"
              >
                <Icon name="lucide:archive" class="w-4 h-4 shrink-0" />
                <span>Tutup &amp; Selesaikan Sesi</span>
              </button>
            </div>
          </section>

          <!-- Decision Audit Trail (`bk_decisions`) -->
          <section
            class="bg-white border border-neutral-900 rounded-md p-4 shadow-brutal-sm space-y-3"
          >
            <div class="flex items-center justify-between border-b border-neutral-300 pb-2">
              <h3 class="font-mono text-xs font-semibold uppercase text-neutral-900">
                Log Audit Keputusan BK
              </h3>
              <span class="font-mono text-xs text-neutral-500">
                {{ decisions.length }} CATATAN
              </span>
            </div>

            <div v-if="decisions.length === 0" class="text-xs text-neutral-500">
              Belum ada keputusan resmi yang dicatat pada sesi ini.
            </div>

            <ul v-else class="space-y-2.5">
              <li
                v-for="dec in decisions"
                :key="dec.id"
                class="p-3 bg-canvas border border-neutral-900 rounded-sm space-y-1 text-xs"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono font-semibold uppercase text-neutral-900">
                    {{ formatDecisionLabel(dec.decision_type) }}
                  </span>
                  <span class="font-mono text-neutral-500">
                    {{ formatDateTime(dec.created_at) }}
                  </span>
                </div>
                <p class="text-neutral-600">Oleh: {{ dec.counselor_name }}</p>
                <p
                  v-if="dec.official_note"
                  class="text-neutral-900 leading-relaxed pt-1 border-t border-neutral-300"
                >
                  {{ dec.official_note }}
                </p>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </template>
  </div>
</template>
