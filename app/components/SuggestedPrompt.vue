<script setup lang="ts">
interface Props {
  text: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  select: [text: string]
}>()
</script>

<template>
  <button
    type="button"
    class="inline-flex items-center gap-1.5 min-h-11 px-3 py-2 bg-white text-xs font-mono text-neutral-900 border border-neutral-900 rounded-sm hover:bg-sky-50 active:translate-x-0.5 active:translate-y-0.5 transition-all duration-100 text-left"
    @click="emit('select', props.text)"
  >
    <Icon name="lucide:arrow-up-right" class="w-3.5 h-3.5 text-sky-700 shrink-0" />
    <span>{{ props.text }}</span>
  </button>
</template>
