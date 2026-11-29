<script setup lang="ts">
interface InterviewMessageRecord {
  id: string;
  role: string;
  content: string;
  created_at: string;
}

interface FeedbackDetailItem {
  question: string;
  score: number;
  comment: string;
}

interface ParsedAiFeedback {
  summary?: string;
  feedback?: FeedbackDetailItem[];
}

interface InterviewDetailRecord {
  id: string;
  target_role: string;
  difficulty: string;
  final_score: number | null;
  ai_feedback: ParsedAiFeedback | string | null;
  created_at: string;
  messages: InterviewMessageRecord[];
}

definePageMeta({ layout: "dashboard", middleware: ["auth"] });

useSeoMeta({
  title: "Detail Hasil Wawancara Beasiswa - Evaluasi & Masukan AI | FuturePath",
  description:
    "Lihat rincian evaluasi, skor per pertanyaan, dan masukan AI untuk latihan wawancara beasiswamu di FuturePath.",
  ogTitle: "Detail Hasil Wawancara Beasiswa - FuturePath",
  ogDescription:
    "Evaluasi lengkap dan masukan AI untuk performa wawancara beasiswamu.",
  robots: "noindex, nofollow",
});

const route = useRoute();
const loading = ref(true);
const simulation = ref<InterviewDetailRecord | null>(null);
const { authFetch } = useAuthFetch();
const { userName } = useGetUsername();

const feedback = computed<ParsedAiFeedback | null>(() => {
  const raw = simulation.value?.ai_feedback;
  if (!raw) return null;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as ParsedAiFeedback;
    } catch {
      return null;
    }
  }
  return raw;
});

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDifficulty(d: string): string {
  const map: Record<string, string> = {
    easy: "Mudah",
    medium: "Sedang",
    hard: "Sulit",
  };
  return map[d] || d;
}

function getUserAnswer(questionIndex: number): string {
  const messages = simulation.value?.messages || [];
  const userMessages = messages.filter((m) => m.role === "user");
  return userMessages[questionIndex]?.content || "";
}

function getScoreBadgeClasses(score: number): string {
  if (score >= 80) return "bg-emerald-50 text-emerald-900 border-neutral-900";
  if (score >= 60) return "bg-amber-50 text-amber-900 border-neutral-900";
  return "bg-rose-50 text-rose-900 border-neutral-900";
}

onMounted(async () => {
  try {
    const data = await authFetch<InterviewDetailRecord>(
      `/api/history/interviews/${route.params.id}`,
    );
    simulation.value = data;
  } catch (err: unknown) {
    console.error("Failed to fetch interview:", err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Top Header -->
    <header class="flex items-center gap-3 border-b border-neutral-900 pb-3">
      <NuxtLink
        to="/education/interview/history"
        aria-label="Kembali ke riwayat wawancara beasiswa"
        class="inline-flex items-center justify-center min-h-11 min-w-11 bg-white border border-neutral-900 rounded-md text-neutral-900 hover:bg-subtle transition-colors shrink-0"
      >
        <Icon name="lucide:arrow-left" class="w-4 h-4" />
      </NuxtLink>

      <div class="flex-1 min-w-0">
        <h1 class="text-lg md:text-xl font-medium text-neutral-900 truncate">
          {{ simulation?.target_role || "Detail Wawancara Beasiswa" }}
        </h1>
        <p
          v-if="simulation"
          class="font-mono text-xs text-neutral-500 uppercase"
        >
          {{ formatDate(simulation.created_at) }} •
          {{ formatDifficulty(simulation.difficulty) }}
        </p>
      </div>
    </header>

    <!-- Loading -->
    <SimulationSkeleton v-if="loading" :question-count="3" />

    <template v-else-if="simulation">
      <!-- Score Summary Strip -->
      <ScoreCard
        v-if="simulation.final_score != null"
        :score="simulation.final_score"
        title="Skor Keseluruhan"
      />

      <!-- Summary Card -->
      <section
        v-if="feedback?.summary"
        class="bg-white border border-neutral-900 rounded-md p-5 space-y-2.5"
      >
        <div
          class="flex items-center justify-between border-b border-neutral-300 pb-2"
        >
          <span
            class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
          >
            Ringkasan Evaluasi {{ userName }}
          </span>
          <Icon name="lucide:file-text" class="w-4 h-4 text-neutral-600" />
        </div>
        <p
          class="text-sm md:text-base font-light text-neutral-800 leading-relaxed whitespace-pre-wrap"
        >
          {{ feedback.summary }}
        </p>
      </section>

      <!-- Detailed Question Feedback -->
      <section v-if="feedback?.feedback?.length" class="space-y-4">
        <div
          class="flex items-center justify-between border-b border-neutral-900 pb-2"
        >
          <span
            class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
          >
            Detail per Pertanyaan
          </span>
          <span class="font-mono text-xs text-neutral-500">
            {{ feedback.feedback.length }} SOAL
          </span>
        </div>

        <article
          v-for="(fb, index) in feedback.feedback"
          :key="index"
          class="bg-white border border-neutral-900 rounded-md p-4 md:p-5 space-y-3"
        >
          <div class="flex items-start justify-between gap-3">
            <h3
              class="text-sm md:text-base font-medium text-neutral-900 leading-snug"
            >
              <span class="font-mono text-sky-700 mr-1.5"
                >Q{{ String(index + 1).padStart(2, "0") }}.</span
              >
              {{ fb.question }}
            </h3>
            <span
              :class="[
                'shrink-0 px-2.5 py-0.5 border rounded-sm font-mono text-xs font-medium',
                getScoreBadgeClasses(fb.score),
              ]"
            >
              {{ fb.score }} / 100
            </span>
          </div>

          <div
            v-if="getUserAnswer(index)"
            class="p-3 bg-subtle border border-neutral-300 rounded-sm"
          >
            <span
              class="block font-mono text-xs text-neutral-500 uppercase mb-1"
              >Jawabanmu</span
            >
            <p
              class="text-xs md:text-sm font-normal text-neutral-700 leading-relaxed"
            >
              “{{ getUserAnswer(index) }}”
            </p>
          </div>

          <p class="text-sm font-light text-neutral-900 leading-relaxed">
            {{ fb.comment }}
          </p>
        </article>
      </section>

      <div
        v-else
        class="bg-white border border-neutral-900 rounded-md p-6 text-center text-sm font-light text-neutral-600"
      >
        Rincian evaluasi per pertanyaan belum tersedia untuk sesi ini.
      </div>

      <!-- Footer -->
      <div class="flex items-center justify-between pt-2">
        <NuxtLink
          to="/education/interview/history"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 bg-white text-neutral-900 text-sm border border-neutral-900 rounded-md hover:bg-subtle transition-colors"
        >
          <Icon name="lucide:arrow-left" class="w-4 h-4" />
          <span>Kembali ke Daftar</span>
        </NuxtLink>

        <NuxtLink
          to="/education/interview"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
        >
          <span>Latihan Lagi</span>
          <Icon name="lucide:arrow-right" class="w-4 h-4" />
        </NuxtLink>
      </div>
    </template>

    <!-- Not Found -->
    <UiEmptyState
      v-else
      title="Data Wawancara Tidak Ditemukan"
      description="Simulasi wawancara beasiswa yang kamu cari tidak tersedia atau telah dihapus."
    >
      <template #action>
        <NuxtLink
          to="/education/interview/history"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
        >
          <span>Kembali ke Daftar</span>
        </NuxtLink>
      </template>
    </UiEmptyState>
  </div>
</template>
