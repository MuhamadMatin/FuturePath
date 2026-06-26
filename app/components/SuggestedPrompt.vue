<template>
  <button
    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sky-50 text-sky-700 text-sm font-medium border border-sky-100 hover:bg-sky-100 hover:border-sky-200 cursor-pointer select-none transition-all duration-200 dark:bg-sky-950/30 dark:text-sky-400 dark:border-sky-900 dark:hover:bg-sky-950/50 dark:hover:border-sky-800"
    @click="$emit('select', text)"
  >
    <svg class="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
    {{ text }}
  </button>
</template>

<script setup lang="ts">
defineProps<{ text: string }>()
defineEmits<{ select: [text: string] }>()
</script>
