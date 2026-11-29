<template>
  <NuxtLink v-if="to" :to="to" class="block group cursor-pointer h-full">
    <UiGlassCard :class="['h-full p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60 dark:hover:shadow-black/30', hoverBorder]">
      <slot />
    </UiGlassCard>
  </NuxtLink>
  <div v-else class="group h-full">
    <UiGlassCard :class="['h-full p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60 dark:hover:shadow-black/30', hoverBorder]">
      <slot />
    </UiGlassCard>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ to?: string; color?: 'blue' | 'emerald' | 'amber' }>()
const borderMap: Record<string, string> = {
  blue: 'hover:border-sky-200 dark:hover:border-sky-800',
  emerald: 'hover:border-emerald-200 dark:hover:border-emerald-800',
  amber: 'hover:border-amber-200 dark:hover:border-amber-800',
}
const hoverBorder = computed(() => borderMap[props.color || 'blue'] || borderMap.blue)
</script>
