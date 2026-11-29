<script setup lang="ts">
interface Props {
  score: number
  title: string
}

const props = defineProps<Props>()

const scoreBadgeClass = computed(() => {
  if (props.score >= 80) return 'bg-emerald-100 text-emerald-900 border-neutral-900'
  if (props.score >= 60) return 'bg-amber-100 text-amber-900 border-neutral-900'
  return 'bg-rose-100 text-rose-900 border-neutral-900'
})

const scoreLabel = computed(() => {
  if (props.score >= 80) return 'SANGAT BAIK'
  if (props.score >= 60) return 'CUKUP BAIK'
  return 'PERLU LATIHAN'
})

const readinessNote = computed(() => {
  if (props.score >= 80) return 'Siap menghadapi wawancara nyata'
  if (props.score >= 60) return 'Perkuat struktur & contoh konkret'
  return 'Latih kembali dengan metode STAR'
})

const filledSegments = computed(() => {
  const clamped = Math.max(0, Math.min(100, props.score))
  return Math.round(clamped / 10)
})
</script>

<template>
  <section class="bg-white border border-neutral-900 rounded-md shadow-brutal-sm overflow-hidden">
    <div class="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-900">
      <!-- Cell 1: Numeric Score -->
      <div class="p-4 md:p-5 flex items-baseline justify-between md:flex-col md:justify-between gap-2">
        <span class="font-mono text-xs uppercase tracking-wider text-neutral-500">
          {{ props.title }}
        </span>
        <div class="flex items-baseline gap-1.5 md:mt-2">
          <span class="font-mono text-3xl md:text-4xl font-medium text-neutral-900 tracking-tight">
            {{ props.score }}
          </span>
          <span class="font-mono text-sm text-neutral-500">/ 100</span>
        </div>
      </div>

      <!-- Cell 2: Readiness Status -->
      <div class="p-4 md:p-5 flex flex-col justify-between gap-2">
        <span class="font-mono text-xs uppercase tracking-wider text-neutral-500">
          Predikat Kesiapan
        </span>
        <div class="flex flex-wrap items-center gap-2 md:mt-2">
          <span
            :class="[
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border font-mono text-xs font-medium uppercase',
              scoreBadgeClass,
            ]"
          >
            <Icon name="lucide:award" class="w-3.5 h-3.5" />
            {{ scoreLabel }}
          </span>
        </div>
        <p class="text-xs text-neutral-600 font-normal">
          {{ readinessNote }}
        </p>
      </div>

      <!-- Cell 3: Segmented Score Bar -->
      <div class="p-4 md:p-5 bg-subtle flex flex-col justify-between gap-2.5">
        <div class="flex items-center justify-between">
          <span class="font-mono text-xs uppercase tracking-wider text-neutral-500">
            Skala Evaluasi
          </span>
          <span class="font-mono text-xs font-medium text-neutral-900">
            {{ props.score }}%
          </span>
        </div>
        <div class="flex gap-1 w-full">
          <div
            v-for="segment in 10"
            :key="segment"
            :class="[
              'flex-1 h-3 rounded-sm border border-neutral-900',
              segment <= filledSegments ? 'bg-sky-600' : 'bg-white',
            ]"
          />
        </div>
        <span class="font-mono text-xs text-neutral-500">
          EVALUASI OTOMATIS AI
        </span>
      </div>
    </div>
  </section>
</template>
