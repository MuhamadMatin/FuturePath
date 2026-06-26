<template>
  <NuxtLink v-if="to" :to="to" :class="classes">
    <slot />
  </NuxtLink>
  <button v-else :type="type || 'button'" :disabled="disabled" :class="classes">
    <slot />
  </button>
</template>

<script setup lang="ts">
const props = defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost'
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  to?: string
}>()

const base = 'inline-flex items-center justify-center gap-2 font-semibold active:scale-[0.98] transition-all duration-300 ease-out disabled:opacity-40 disabled:cursor-not-allowed'

const variants: Record<string, string> = {
  primary: [
    base,
    'px-6 py-3 rounded-xl',
    'bg-gradient-to-r from-sky-500 to-blue-600 text-white',
    'shadow-lg shadow-sky-500/25',
    'hover:shadow-xl hover:shadow-sky-500/30 hover:from-sky-600 hover:to-blue-700',
  ].join(' '),
  secondary: [
    base,
    'px-6 py-3 rounded-xl',
    'bg-white border-2 border-sky-200 text-sky-700',
    'hover:bg-sky-50 hover:border-sky-300',
    'dark:bg-dark-card dark:border-dark-border dark:text-sky-400',
    'dark:hover:bg-dark-hover dark:hover:border-sky-800',
  ].join(' '),
  ghost: [
    base,
    'px-4 py-2 rounded-lg',
    'text-slate-600 font-medium',
    'hover:bg-slate-100 hover:text-slate-900',
    'dark:text-slate-400 dark:hover:bg-dark-hover dark:hover:text-slate-100',
  ].join(' '),
}

const classes = computed(() => variants[props.variant || 'primary'])
</script>
