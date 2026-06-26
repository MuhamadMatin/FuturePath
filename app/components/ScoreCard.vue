<template>
  <UiGlassCard class="p-8 text-center animate-slide-up">
    <div class="relative w-32 h-32 mx-auto mb-6">
      <svg class="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="42" stroke-width="8" fill="none" class="stroke-slate-100 dark:stroke-dark-card" />
        <circle cx="50" cy="50" r="42" stroke-width="8" fill="none" :class="scoreColor" stroke-linecap="round" :stroke-dasharray="circumference" :stroke-dashoffset="offset" class="transition-all duration-1000 ease-out" />
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center">
        <span class="text-3xl font-bold text-slate-900 dark:text-white">{{ score }}</span>
        <span class="text-xs text-slate-400 font-medium">/100</span>
      </div>
    </div>
    <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-1">{{ title }}</h3>
    <p :class="['text-sm font-semibold', score >= 80 ? 'text-emerald-600' : score >= 60 ? 'text-amber-600' : 'text-red-500']">{{ scoreLabel }}</p>
  </UiGlassCard>
</template>

<script setup lang="ts">
const props = defineProps<{ score: number; title: string }>()
const circumference = 2 * Math.PI * 42
const offset = computed(() => circumference - (props.score / 100) * circumference)
const scoreColor = computed(() => { if (props.score >= 80) return 'stroke-emerald-500'; if (props.score >= 60) return 'stroke-amber-500'; return 'stroke-red-500' })
const scoreLabel = computed(() => { if (props.score >= 80) return 'Sangat Baik! 🎉'; if (props.score >= 60) return 'Cukup Baik 👍'; return 'Perlu Latihan 💪' })
</script>
