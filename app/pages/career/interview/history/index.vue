<script setup lang="ts">
interface InterviewSummary {
  id: string;
  target_role: string;
  difficulty: string;
  final_score: number | null;
  created_at: string;
  updated_at?: string | null;
}

definePageMeta({ layout: "dashboard", middleware: ["role"] });

useSeoMeta({
  title: "Hasil Simulasi Wawancara Kerja - Cek Nilai & Progressmu | FuturePath",
  description:
    "Lihat daftar hasil latihan interview kerjamu. Cek di mana yang masih kurang dan apa aja yang udah bagus buat persiapan kerja nanti. Pantau progress wawancaramu.",
  ogTitle: "Hasil Simulasi Wawancara Kerja - FuturePath",
  ogDescription:
    "Pantau skor dan perkembangan latihan wawancara kerjamu di FuturePath.",
  ogUrl: "/career/interview/history",
  robots: "noindex, nofollow",
});

const loading = ref(true);
const interviews = ref<InterviewSummary[]>([]);
const searchQuery = ref("");
const { authFetch } = useAuthFetch();
const { userName } = useGetUsername();

const careerInterviews = computed(() =>
  interviews.value.filter((item) => !item.target_role?.startsWith("Beasiswa")),
);

const averageScore = computed(() => {
  const scored = careerInterviews.value.filter(
    (item) => typeof item.final_score === "number",
  );
  if (scored.length === 0) return 0;
  return Math.round(
    scored.reduce((sum, item) => sum + (item.final_score ?? 0), 0) /
      scored.length,
  );
});

const filteredInterviews = computed(() => {
  if (!searchQuery.value.trim()) return careerInterviews.value;
  const q = searchQuery.value.toLowerCase();
  return careerInterviews.value.filter(
    (item) =>
      item.target_role?.toLowerCase().includes(q) ||
      formatDifficulty(item.difficulty).toLowerCase().includes(q),
  );
});

function scoreBadgeClasses(score: number | null): string {
  if (score === null) return "bg-subtle text-neutral-600 border-neutral-900";
  if (score >= 80) return "bg-emerald-50 text-emerald-900 border-neutral-900";
  if (score >= 60) return "bg-amber-50 text-amber-900 border-neutral-900";
  return "bg-rose-50 text-rose-900 border-neutral-900";
}

function difficultyBadgeClasses(difficulty: string): string {
  if (difficulty === "hard")
    return "bg-rose-50 text-rose-900 border-neutral-900";
  if (difficulty === "medium")
    return "bg-amber-50 text-amber-900 border-neutral-900";
  return "bg-emerald-50 text-emerald-900 border-neutral-900";
}

function formatDifficulty(d: string): string {
  const map: Record<string, string> = {
    easy: "Mudah",
    medium: "Sedang",
    hard: "Sulit",
  };
  return map[d] || d;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function scoreSegments(score: number | null): number {
  if (score === null) return 0;
  return Math.round(Math.max(0, Math.min(100, score)) / 20);
}

onMounted(async () => {
  try {
    const data = await authFetch<InterviewSummary[]>("/api/history/interviews");
    interviews.value = data;
  } catch (err: unknown) {
    console.error("Failed to fetch interviews:", err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <!-- Header -->
    <header class="space-y-4">
      <div
        class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-900 pb-3"
      >
        <div class="space-y-1">
          <span
            class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-500"
          >
            ARSIP WAWANCARA KERJA
          </span>
          <h1
            class="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900"
          >
            Riwayat Wawancara Kerja
          </h1>
          <p class="text-sm font-light text-neutral-600">
            Halo
            <strong class="font-medium text-neutral-900">{{ userName }}</strong
            >, pantau perkembangan skor latihan wawancaramu di sini.
          </p>
        </div>

        <NuxtLink
          to="/career/interview"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100 shrink-0"
        >
          <Icon name="lucide:plus" class="w-4 h-4" />
          <span>Mulai Wawancara</span>
        </NuxtLink>
      </div>

      <!-- Search, Average Badge, & Switch -->
      <div
        class="flex flex-col md:flex-row items-stretch md:items-center gap-3"
      >
        <div class="relative flex-1">
          <Icon
            name="lucide:search"
            class="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Telusuri posisi atau tingkat kesulitan..."
            class="w-full min-h-11 pl-10 pr-3.5 py-2.5 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1"
          />
        </div>

        <div class="flex items-center gap-2.5 shrink-0">
          <div
            v-if="careerInterviews.length > 0"
            class="inline-flex items-center gap-2 min-h-11 px-3.5 bg-white border border-neutral-900 rounded-md font-mono text-xs"
          >
            <span class="text-neutral-500 uppercase">Rata-rata:</span>
            <span class="font-semibold text-neutral-900"
              >{{ averageScore }} / 100</span
            >
          </div>

          <NuxtLink
            to="/education/interview/history"
            class="inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 bg-white text-neutral-900 text-xs font-mono uppercase border border-neutral-900 rounded-md hover:bg-subtle transition-colors"
          >
            <Icon name="lucide:award" class="w-4 h-4" />
            <span>Beasiswa</span>
          </NuxtLink>
        </div>
      </div>
    </header>

    <!-- Loading Skeleton -->
    <div
      v-if="loading"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      <div
        v-for="i in 6"
        :key="i"
        class="p-5 bg-white border border-neutral-900 rounded-md animate-pulse space-y-3"
      >
        <div class="h-4 bg-neutral-200 rounded-sm w-3/4" />
        <div class="h-8 bg-subtle rounded-sm w-1/3" />
        <div class="h-3 bg-subtle rounded-sm w-1/2" />
      </div>
    </div>

    <!-- Empty State -->
    <UiEmptyState
      v-else-if="filteredInterviews.length === 0 && !searchQuery"
      title="Belum Ada Riwayat Wawancara Kerja"
      description="Mulai simulasi wawancara kerja pertamamu untuk mendapatkan skor dan evaluasi terstruktur dari AI."
    >
      <template #icon>
        <Icon name="lucide:mic" class="w-6 h-6 text-neutral-700" />
      </template>
      <template #action>
        <NuxtLink
          to="/career/interview"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
        >
          <Icon name="lucide:play" class="w-4 h-4" />
          <span>Mulai Simulasi Sekarang</span>
        </NuxtLink>
      </template>
    </UiEmptyState>

    <!-- Search Empty -->
    <div
      v-else-if="filteredInterviews.length === 0 && searchQuery"
      class="bg-white border border-neutral-900 rounded-md p-8 text-center"
    >
      <p class="text-sm text-neutral-600">
        Tidak ditemukan wawancara yang sesuai dengan "<strong
          class="font-medium text-neutral-900"
          >{{ searchQuery }}</strong
        >".
      </p>
    </div>

    <!-- Interview Grid -->
    <section
      v-else
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      <NuxtLink
        v-for="interview in filteredInterviews"
        :key="interview.id"
        :to="`/career/interview/history/${interview.id}`"
        class="group bg-white border border-neutral-900 rounded-md p-5 flex flex-col justify-between gap-4 hover:shadow-brutal transition-shadow duration-150"
      >
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span
              :class="[
                'px-2 py-0.5 border rounded-sm font-mono text-xs uppercase',
                difficultyBadgeClasses(interview.difficulty),
              ]"
            >
              {{ formatDifficulty(interview.difficulty) }}
            </span>
            <span class="font-mono text-xs text-neutral-500">
              {{ formatDate(interview.created_at) }}
            </span>
          </div>

          <h2
            class="text-base font-medium text-neutral-900 group-hover:text-sky-700 line-clamp-2"
          >
            {{ interview.target_role }}
          </h2>
        </div>

        <div class="space-y-2.5 pt-3 border-t border-neutral-300">
          <div class="flex items-baseline justify-between">
            <span class="font-mono text-xs text-neutral-500 uppercase"
              >Skor Akhir</span
            >
            <span
              :class="[
                'px-2 py-0.5 border rounded-sm font-mono text-sm font-medium',
                scoreBadgeClasses(interview.final_score),
              ]"
            >
              {{
                interview.final_score !== null
                  ? `${interview.final_score} / 100`
                  : "Belum dinilai"
              }}
            </span>
          </div>

          <div class="flex gap-1">
            <div
              v-for="seg in 5"
              :key="seg"
              :class="[
                'flex-1 h-2 rounded-sm border border-neutral-900',
                seg <= scoreSegments(interview.final_score)
                  ? 'bg-sky-600'
                  : 'bg-subtle',
              ]"
            />
          </div>
        </div>
      </NuxtLink>
    </section>

    <!-- Footer Count -->
    <footer
      v-if="careerInterviews.length > 0"
      class="flex items-center justify-between pt-2 border-t border-neutral-300 font-mono text-xs text-neutral-500"
    >
      <span>TOTAL {{ careerInterviews.length }} WAWANCARA KERJA</span>
      <span v-if="searchQuery"
        >{{ filteredInterviews.length }} HASIL PENCARIAN</span
      >
    </footer>
  </div>
</template>
