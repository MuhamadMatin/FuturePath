<script setup lang="ts">
interface Props {
  question: string;
  questionNumber: number;
  totalQuestions: number;
  modelValue: string;
  timeLeft?: number;
  disabled?: boolean;
  interviewerLabel?: string;
  questionTypeLabel?: string;
  tipText?: string;
  fullWidth?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  timeLeft: undefined,
  disabled: false,
  interviewerLabel: "PEWAWANCARA AI • HRD TEKNIS",
  questionTypeLabel: "",
  tipText:
    "Gunakan metode STAR (Situasi, Tugas, Aksi konkret, dan Hasil terukur) agar jawabanmu terstruktur dan meyakinkan.",
  fullWidth: false,
});

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const formattedTime = computed(() => {
  if (props.timeLeft === undefined) return "--:--";
  const minutes = Math.floor(props.timeLeft / 60);
  const seconds = props.timeLeft % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
});

const progressPercent = computed(() => {
  if (props.totalQuestions <= 0) return 0;
  return Math.round((props.questionNumber / props.totalQuestions) * 100);
});

const defaultQuestionTag = computed(() => {
  return `PERTANYAAN ${String(props.questionNumber).padStart(2, "0")}`;
});

const isTimeWarning = computed(
  () => props.timeLeft !== undefined && props.timeLeft <= 30,
);
const charCount = computed(() => props.modelValue.length);
const hasAnswer = computed(() => props.modelValue.trim().length > 0);
</script>

<template>
  <div
    :class="[
      'w-full space-y-5 md:space-y-6',
      props.fullWidth ? '' : 'max-w-3xl mx-auto',
    ]"
  >
    <!-- Unified 3-Cell Stepper & Timer Strip (Mobile Stacked -> Tablet/Desktop 3 Columns) -->
    <div
      class="grid grid-cols-1 md:grid-cols-3 bg-white border border-neutral-900 rounded-md divide-y md:divide-y-0 md:divide-x divide-neutral-900 shadow-brutal-sm overflow-hidden"
    >
      <div
        class="p-3.5 flex items-center justify-between gap-2 md:flex-col md:items-start md:justify-center md:gap-1"
      >
        <p class="font-mono text-xs uppercase tracking-wider text-neutral-500">
          STATUS TAHAPAN
        </p>
        <p class="font-mono text-xs md:text-sm font-medium text-neutral-900">
          PERTANYAAN {{ props.questionNumber }} DARI {{ props.totalQuestions }}
        </p>
      </div>

      <div class="p-3.5 flex flex-col justify-center gap-1.5">
        <div class="flex items-center justify-between gap-2">
          <span
            class="font-mono text-xs uppercase tracking-wider text-neutral-500"
          >
            PROGRES SESI
          </span>
          <span class="font-mono text-xs font-semibold text-sky-700">
            {{ progressPercent }}% TUNTAS
          </span>
        </div>
        <div class="flex gap-1 w-full">
          <div
            v-for="step in props.totalQuestions"
            :key="step"
            :class="[
              'flex-1 h-2 rounded-sm border border-neutral-900 transition-colors',
              step <= props.questionNumber ? 'bg-sky-600' : 'bg-subtle',
            ]"
          />
        </div>
      </div>

      <div
        class="p-3.5 flex items-center justify-between gap-2 md:flex-col md:items-start md:justify-center md:gap-1"
      >
        <p class="font-mono text-xs uppercase tracking-wider text-neutral-500">
          SISA WAKTU
        </p>
        <div
          :class="[
            'inline-flex items-center gap-1.5 font-mono text-xs md:text-sm font-medium px-2 py-0.5 rounded-sm border',
            isTimeWarning
              ? 'bg-rose-50 text-rose-900 border-neutral-900'
              : 'bg-subtle text-neutral-900 border-neutral-300',
          ]"
        >
          <Icon name="lucide:timer" class="w-4 h-4 text-sky-700 shrink-0" />
          <span>{{ formattedTime }}</span>
        </div>
      </div>
    </div>

    <!-- Active Question Box -->
    <section
      class="bg-white border border-neutral-900 rounded-md p-4 md:p-5 flex flex-col gap-4 shadow-brutal"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span
          class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-subtle text-neutral-900 border border-neutral-900 rounded-sm font-mono text-xs font-medium uppercase tracking-wide"
        >
          <Icon name="lucide:bot" class="w-3.5 h-3.5 text-sky-700 shrink-0" />
          <span>[{{ props.interviewerLabel }}]</span>
        </span>
        <span class="font-mono text-xs text-neutral-500 uppercase">
          {{ props.questionTypeLabel || defaultQuestionTag }}
        </span>
      </div>

      <h2
        class="text-base md:text-lg font-light text-neutral-900 leading-relaxed"
      >
        “{{ props.question }}”
      </h2>

      <!-- STAR Method Guide Box -->
      <div
        class="bg-amber-50 border border-neutral-900 rounded-md p-3 flex items-start gap-2.5"
      >
        <Icon
          name="lucide:lightbulb"
          class="w-4 h-4 text-amber-800 shrink-0 mt-0.5"
        />
        <div class="flex flex-col">
          <span
            class="font-mono text-xs uppercase font-semibold text-amber-900 tracking-wider mb-0.5"
          >
            PANDUAN MENJAWAB
          </span>
          <p class="text-xs sm:text-sm font-normal text-amber-900 leading-snug">
            <strong class="font-semibold">METODE STAR:</strong>
            {{ props.tipText }}
          </p>
        </div>
      </div>
    </section>

    <!-- Student Answer Input Box with Integrated Footer Toolbar -->
    <section class="flex flex-col gap-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <label
          for="interview-answer-textarea"
          class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900 flex items-center gap-1.5"
        >
          <Icon
            name="lucide:pen-line"
            class="w-3.5 h-3.5 text-sky-700 shrink-0"
          />
          <span>INPUT JAWABAN SISWA</span>
        </label>

        <div
          :class="[
            'inline-flex items-center gap-1.5 font-mono text-xs uppercase',
            hasAnswer ? 'text-emerald-800' : 'text-neutral-500',
          ]"
        >
          <span
            :class="[
              'w-1.5 h-1.5 rounded-full shrink-0',
              hasAnswer ? 'bg-emerald-700' : 'bg-neutral-400',
            ]"
          />
          <span>
            {{ hasAnswer ? "TERSINKRON OTOMATIS" : "MENUNGGU JAWABAN" }}
          </span>
        </div>
      </div>

      <div
        class="bg-white border border-neutral-900 rounded-md overflow-hidden shadow-brutal-sm"
      >
        <textarea
          id="interview-answer-textarea"
          :value="props.modelValue"
          :disabled="props.disabled"
          rows="6"
          placeholder="Tuliskan jawaban wawancara kamu di sini secara terstruktur..."
          class="block w-full bg-transparent p-3.5 md:p-4 text-sm md:text-base font-normal text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:bg-canvas leading-relaxed resize-y disabled:bg-subtle disabled:text-neutral-500"
          @input="
            emit(
              'update:modelValue',
              ($event.target as HTMLTextAreaElement).value,
            )
          "
        />

        <!-- Integrated Footer Toolbar -->
        <div
          class="bg-subtle border-t border-neutral-900 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div
            class="flex items-center justify-between sm:justify-start gap-3 font-mono text-xs text-neutral-600"
          >
            <span>{{ charCount }} / 1000 KARAKTER</span>
            <span
              v-if="!$slots.actions"
              :class="
                hasAnswer ? 'text-emerald-900 font-medium' : 'text-neutral-500'
              "
            >
              {{ hasAnswer ? "SIAP LANJUT" : "BELUM DIISI" }}
            </span>
          </div>

          <div
            v-if="$slots.actions"
            class="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 w-full sm:w-auto"
          >
            <slot name="actions" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
