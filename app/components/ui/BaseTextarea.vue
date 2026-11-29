<script setup lang="ts">
interface Props {
  modelValue?: string
  placeholder?: string
  rows?: number | string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '',
  rows: 4,
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <textarea
    :value="props.modelValue"
    :placeholder="props.placeholder"
    :rows="props.rows"
    :disabled="props.disabled"
    class="w-full min-h-11 px-3.5 py-2.5 bg-white text-sm font-normal text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1 resize-none disabled:bg-subtle disabled:text-neutral-500 transition-colors"
    @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
  />
</template>
