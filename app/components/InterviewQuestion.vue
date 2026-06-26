<template>
  <UiGlassCard class="p-8 max-w-2xl mx-auto animate-fade-in">
    <div class="flex items-center justify-between mb-8">
      <span class="text-xs font-semibold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 px-3 py-1 rounded-full">Pertanyaan {{ questionNumber }} / {{ totalQuestions }}</span>
      <div v-if="timeLeft !== undefined" class="flex items-center gap-2">
        <svg class="w-4 h-4 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        <span :class="['text-sm font-mono font-semibold', timeLeft <= 30 ? 'text-red-500' : 'text-slate-600 dark:text-slate-300']">{{ formattedTime }}</span>
      </div>
    </div>
    <div class="w-full h-2 bg-slate-100 dark:bg-dark-card rounded-full mb-8 overflow-hidden">
      <div class="h-full bg-gradient-to-r from-sky-500 to-blue-500 rounded-full transition-all duration-500 ease-out" :style="{ width: `${(questionNumber / totalQuestions) * 100}%` }" />
    </div>
    <div class="mb-8"><h3 class="text-xl font-semibold text-slate-900 dark:text-white leading-relaxed">{{ question }}</h3></div>
    <div><UiBaseTextarea :model-value="modelValue" placeholder="Ketik jawabanmu di sini..." :disabled="disabled" rows="5" class="min-h-[140px]" @update:model-value="$emit('update:modelValue', $event)" /></div>
  </UiGlassCard>
</template>

<script setup lang="ts">
const props = defineProps<{ question: string; questionNumber: number; totalQuestions: number; modelValue: string; timeLeft?: number; disabled?: boolean }>()
defineEmits<{ 'update:modelValue': [value: string] }>()
const formattedTime = computed(() => { if (props.timeLeft === undefined) return ''; const m = Math.floor(props.timeLeft / 60); const s = props.timeLeft % 60; return `${m}:${s.toString().padStart(2, '0')}` })
</script>
