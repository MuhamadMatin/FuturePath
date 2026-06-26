<template>
  <UiGlassCard class="p-10 text-center">
    <div class="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-dark-hover flex items-center justify-center mx-auto mb-5">
      <slot name="icon">
        <svg class="w-8 h-8 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m6 4.125l2.25 2.25m0 0l2.25 2.25M12 13.875l2.25-2.25M12 13.875l-2.25 2.25M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
        </svg>
      </slot>
    </div>
    <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-2">{{ title }}</h3>
    <p class="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6">{{ description }}</p>
    <slot name="action" />
  </UiGlassCard>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  description: string
}>()
</script>
