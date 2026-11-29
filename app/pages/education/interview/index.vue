<script setup lang="ts">
interface DifficultyOption {
  value: "easy" | "medium" | "hard";
  label: string;
  hint: string;
}

definePageMeta({ layout: "dashboard", middleware: ["role"] });

useSeoMeta({
  title: "Simulasi Wawancara Beasiswa - Latihan Seleksi Beasiswa | FuturePath",
  description:
    "Latihan wawancara khusus untuk seleksi beasiswa kuliah seperti KIP-Kuliah, Djarum, Unggulan, dan lainnya. Biar makin percaya diri saat seleksi beasiswa beneran.",
  ogTitle: "Simulasi Wawancara Beasiswa - FuturePath",
  ogDescription:
    "Persiapkan diri untuk wawancara beasiswa dengan simulasi AI. Latihan pertanyaan KIP-K, Djarum, Unggulan, dan beasiswa lainnya!",
  ogUrl: "/education/interview",
  twitterTitle: "Simulasi Wawancara Beasiswa - FuturePath",
  twitterDescription:
    "Latihan wawancara beasiswa dengan AI! KIP-Kuliah, Djarum, Unggulan — dapatkan pertanyaan realistis dan evaluasi langsung.",
});

const scholarships: string[] = [
  "Beasiswa KIP-Kuliah",
  "Beasiswa Unggulan Kemdikbud",
  "Beasiswa BCA",
  "Beasiswa Djarum Plus",
  "Beasiswa Perintis",
  "Beasiswa BUMN",
  "Beasiswa Universitas Internal",
];

const difficulties: DifficultyOption[] = [
  { value: "easy", label: "Mudah", hint: "Motivasi & latar belakang" },
  { value: "medium", label: "Sedang", hint: "Kepemimpinan & kontribusi" },
  { value: "hard", label: "Sulit", hint: "Visi misi & studi kasus" },
];

const {
  stage,
  setupForm,
  questions,
  answers,
  currentIndex,
  results,
  timeLeft,
  startingInterview,
  evaluating,
  isError,
  errorMessage,
  allAnswered,
  startInterview,
  submitInterview,
  retryEvaluation,
  resetInterview,
} = useAIInterview(
  "/api/education/interviews/start",
  "/api/education/interviews/evaluate",
);

const { userName } = useGetUsername();

const selectedDifficultyLabel = computed(() => {
  return (
    difficulties.find((d) => d.value === setupForm.difficulty)?.label ||
    setupForm.difficulty
  );
});

function getScoreBadgeClasses(score: number): string {
  if (score >= 80) return "bg-emerald-50 text-emerald-900 border-neutral-900";
  if (score >= 60) return "bg-amber-50 text-amber-900 border-neutral-900";
  return "bg-rose-50 text-rose-900 border-neutral-900";
}
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- STAGE 1: SETUP -->
    <div v-if="stage === 'setup'" class="space-y-6">
      <header
        class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-900 pb-3"
      >
        <div class="space-y-1">
          <span
            class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-500"
          >
            SIMULASI WAWANCARA BEASISWA
          </span>
          <h1
            class="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900"
          >
            Simulasi Wawancara Beasiswa
          </h1>
          <p class="text-sm font-light text-neutral-600">
            Latih narasi motivasi belajar, rencana studi, dan kontribusi
            sosialmu bersama pewawancara AI dengan struktur evaluasi metode
            STAR.
          </p>
        </div>

        <NuxtLink
          to="/education/interview/history"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 bg-white text-neutral-900 text-sm border border-neutral-900 rounded-md hover:bg-subtle transition-colors shrink-0"
        >
          <Icon name="lucide:history" class="w-4 h-4" />
          <span>Riwayat</span>
        </NuxtLink>
      </header>

      <!-- Setup Error Alert -->
      <div
        v-if="isError"
        class="p-4 bg-rose-50 border border-neutral-900 rounded-md text-sm text-rose-900 flex items-start gap-2.5"
      >
        <Icon name="lucide:alert-circle" class="w-4 h-4 shrink-0 mt-0.5" />
        <span>{{ errorMessage }}</span>
      </div>

      <!-- Setup Card -->
      <section
        class="bg-white border border-neutral-900 rounded-md p-5 md:p-7 shadow-brutal-sm space-y-6"
      >
        <div
          class="flex items-center justify-between border-b border-neutral-900 pb-3"
        >
          <div>
            <span class="font-mono text-xs uppercase text-neutral-500 block">
              KONFIGURASI SESI
            </span>
            <h2
              class="text-base md:text-lg font-medium text-neutral-900 mt-0.5"
            >
              Halo {{ userName }}, pilih skenario wawancara beasiswa
            </h2>
          </div>
          <Icon name="lucide:award" class="w-5 h-5 text-sky-700 shrink-0" />
        </div>

        <div class="space-y-5">
          <!-- Scholarship Select -->
          <div class="space-y-1.5">
            <label
              for="scholarship-interview-role"
              class="block font-mono text-xs uppercase tracking-wider text-neutral-600"
            >
              Tujuan Beasiswa
            </label>
            <select
              id="scholarship-interview-role"
              v-model="setupForm.role"
              class="w-full min-h-11 px-3.5 py-2.5 bg-white text-sm text-neutral-900 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1"
            >
              <option value="" disabled>Pilih program beasiswa...</option>
              <option
                v-for="scholarship in scholarships"
                :key="scholarship"
                :value="scholarship"
              >
                {{ scholarship }}
              </option>
            </select>
          </div>

          <!-- Difficulty Grid -->
          <div class="space-y-2">
            <span
              class="block font-mono text-xs uppercase tracking-wider text-neutral-600"
            >
              Tingkat Seleksi
            </span>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                v-for="diff in difficulties"
                :key="diff.value"
                type="button"
                :class="[
                  'min-h-11 p-3.5 text-left border border-neutral-900 rounded-md transition-all duration-100',
                  setupForm.difficulty === diff.value
                    ? 'bg-sky-100 text-neutral-900 shadow-brutal-sm font-medium'
                    : 'bg-white text-neutral-700 hover:bg-subtle',
                ]"
                @click="setupForm.difficulty = diff.value"
              >
                <span
                  class="block font-mono text-xs font-medium uppercase text-neutral-900"
                >
                  {{ diff.label }}
                </span>
                <span class="block text-xs font-light text-neutral-600 mt-0.5">
                  {{ diff.hint }}
                </span>
              </button>
            </div>
          </div>

          <!-- Start CTA -->
          <div class="pt-2">
            <button
              type="button"
              :disabled="
                !setupForm.role || !setupForm.difficulty || startingInterview
              "
              class="w-full inline-flex items-center justify-center gap-2 min-h-11 px-5 py-3 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100 disabled:opacity-40 disabled:cursor-not-allowed"
              @click="startInterview"
            >
              <Icon
                v-if="startingInterview"
                name="lucide:loader-2"
                class="w-4 h-4 animate-spin"
              />
              <Icon v-else name="lucide:play" class="w-4 h-4" />
              <span>{{
                startingInterview
                  ? "Menyiapkan 5 Pertanyaan..."
                  : "Mulai Simulasi Beasiswa"
              }}</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Horizontal Metric Spec Strip -->
      <section
        class="grid grid-cols-1 md:grid-cols-3 bg-white border border-neutral-900 rounded-md divide-y md:divide-y-0 md:divide-x divide-neutral-900"
      >
        <div class="p-4 flex items-center justify-between md:block">
          <p class="font-mono text-xs uppercase text-neutral-500">
            Jumlah Soal
          </p>
          <p class="font-mono text-xl font-medium text-neutral-900 md:mt-1">
            05 Pertanyaan
          </p>
        </div>
        <div class="p-4 flex items-center justify-between md:block">
          <p class="font-mono text-xs uppercase text-neutral-500">
            Batas Waktu
          </p>
          <p class="font-mono text-xl font-medium text-neutral-900 md:mt-1">
            03:00 / Soal
          </p>
        </div>
        <div class="p-4 flex items-center justify-between md:block">
          <p class="font-mono text-xs uppercase text-neutral-500">
            Umpan Balik
          </p>
          <p class="font-mono text-xl font-medium text-sky-700 md:mt-1">
            Skor 1–100 AI
          </p>
        </div>
      </section>
    </div>

    <!-- STAGE 2: INTERVIEW Q&A -->
    <div v-else-if="stage === 'interview'" class="space-y-5">
      <div
        class="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-900 pb-3"
      >
        <div
          class="inline-flex items-center gap-2 px-2.5 py-1 bg-white border border-neutral-900 rounded-sm"
        >
          <span class="w-2 h-2 rounded-full bg-sky-600" />
          <span
            class="font-mono text-xs uppercase text-neutral-900 font-medium"
          >
            BEASISWA: {{ setupForm.role }} • {{ selectedDifficultyLabel }}
          </span>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 min-h-11 px-3 text-xs font-mono uppercase text-neutral-600 hover:text-rose-900 transition-colors"
          @click="resetInterview"
        >
          <Icon name="lucide:x" class="w-4 h-4" />
          <span>Batalkan</span>
        </button>
      </div>

      <InterviewQuestion
        v-model="answers[currentIndex]"
        :question="questions[currentIndex] || ''"
        :question-number="currentIndex + 1"
        :total-questions="questions.length"
        :time-left="timeLeft"
        interviewer-label="PEWAWANCARA AI • PANEL BEASISWA"
        tip-text="Tekankan motivasi belajar yang autentik, bukti prestasi atau kontribusi sosial, serta rencana dampak jangka panjang setelah lulus."
      />

      <!-- Navigation Actions -->
      <div
        class="max-w-3xl mx-auto flex items-center justify-between gap-3 pt-2"
      >
        <button
          v-if="currentIndex > 0"
          type="button"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 bg-white text-neutral-900 text-sm border border-neutral-900 rounded-md hover:bg-subtle transition-colors"
          @click="currentIndex--"
        >
          <Icon name="lucide:arrow-left" class="w-4 h-4" />
          <span>Sebelumnya</span>
        </button>
        <div v-else />

        <button
          v-if="currentIndex < questions.length - 1"
          type="button"
          :disabled="!answers[currentIndex]?.trim()"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100 disabled:opacity-40 disabled:cursor-not-allowed"
          @click="currentIndex++"
        >
          <span>Pertanyaan Berikutnya</span>
          <Icon name="lucide:arrow-right" class="w-4 h-4" />
        </button>

        <button
          v-else
          type="button"
          :disabled="!allAnswered || evaluating"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 bg-neutral-900 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal-accent hover:bg-neutral-800 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100 disabled:opacity-40 disabled:cursor-not-allowed"
          @click="submitInterview"
        >
          <Icon
            v-if="evaluating"
            name="lucide:loader-2"
            class="w-4 h-4 animate-spin"
          />
          <Icon v-else name="lucide:check-circle-2" class="w-4 h-4" />
          <span>{{
            evaluating ? "Mengevaluasi..." : "Selesai & Evaluasi AI"
          }}</span>
        </button>
      </div>
    </div>

    <!-- STAGE 3: RESULTS -->
    <div v-else-if="stage === 'results'" class="space-y-6">
      <SimulationSkeleton
        v-if="evaluating"
        :question-count="questions.length"
      />

      <SimulationError
        v-else-if="isError"
        :message="errorMessage || undefined"
        @retry="retryEvaluation"
        @reset="resetInterview"
      />

      <template v-else-if="results">
        <header
          class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-neutral-900 pb-3"
        >
          <div class="space-y-1">
            <span
              class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-500"
            >
              HASIL EVALUASI WAWANCARA BEASISWA
            </span>
            <h1
              class="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900"
            >
              Laporan Evaluasi Beasiswa
            </h1>
            <p class="font-mono text-xs text-neutral-600 uppercase">
              BEASISWA: {{ setupForm.role }} • TINGKAT:
              {{ selectedDifficultyLabel }}
            </p>
          </div>

          <NuxtLink
            to="/education/interview/history"
            class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 bg-white text-neutral-900 text-sm border border-neutral-900 rounded-md hover:bg-subtle transition-colors shrink-0"
          >
            <Icon name="lucide:history" class="w-4 h-4" />
            <span>Semua Riwayat</span>
          </NuxtLink>
        </header>

        <ScoreCard :score="results.overallScore" title="Skor Keseluruhan" />

        <!-- Summary Box -->
        <section
          class="bg-white border border-neutral-900 rounded-md p-5 space-y-2.5"
        >
          <div
            class="flex items-center justify-between border-b border-neutral-300 pb-2"
          >
            <span
              class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
            >
              Ringkasan Evaluasi
            </span>
            <Icon name="lucide:file-text" class="w-4 h-4 text-neutral-600" />
          </div>
          <p
            class="text-sm md:text-base font-light text-neutral-800 leading-relaxed whitespace-pre-wrap"
          >
            {{ results.summary }}
          </p>
        </section>

        <!-- Detailed Feedback per Question -->
        <section class="space-y-4">
          <div
            class="flex items-center justify-between border-b border-neutral-900 pb-2"
          >
            <span
              class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
            >
              Rincian per Pertanyaan
            </span>
            <span class="font-mono text-xs text-neutral-500">
              {{ results.feedback.length }} PERTANYAAN
            </span>
          </div>

          <article
            v-for="(fb, index) in results.feedback"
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

            <div class="p-3 bg-subtle border border-neutral-300 rounded-sm">
              <span
                class="block font-mono text-xs text-neutral-500 uppercase mb-1"
                >Jawabanmu</span
              >
              <p
                class="text-xs md:text-sm font-normal text-neutral-700 leading-relaxed"
              >
                “{{ answers[index] || "Tidak dijawab" }}”
              </p>
            </div>

            <div class="space-y-1">
              <span class="block font-mono text-xs text-neutral-500 uppercase"
                >Masukan Evaluator AI</span
              >
              <p class="text-sm font-light text-neutral-900 leading-relaxed">
                {{ fb.comment }}
              </p>
            </div>
          </article>
        </section>

        <!-- Actions Footer -->
        <div
          class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2"
        >
          <NuxtLink
            to="/education/consultant"
            class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 bg-white text-neutral-900 text-sm border border-neutral-900 rounded-md hover:bg-subtle transition-colors"
          >
            <Icon name="lucide:graduation-cap" class="w-4 h-4" />
            <span>Diskusikan Hasil di Konsultasi Pendidikan</span>
          </NuxtLink>

          <button
            type="button"
            class="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
            @click="resetInterview"
          >
            <Icon name="lucide:rotate-ccw" class="w-4 h-4" />
            <span>Latihan Sesi Baru</span>
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
