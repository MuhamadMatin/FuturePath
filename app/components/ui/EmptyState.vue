<script setup lang="ts">
interface Props {
  title: string
  description: string
}

const props = defineProps<Props>()
</script>

<template>
  <div class="bg-white border border-neutral-900 rounded-md p-8 md:p-10 text-center space-y-4">
    <div class="w-12 h-12 rounded-md bg-subtle border border-neutral-900 flex items-center justify-center mx-auto">
      <slot name="icon">
        <Icon name="lucide:inbox" class="w-6 h-6 text-neutral-600" />
      </slot>
    </div>
    <div class="space-y-1.5">
      <h3 class="text-base md:text-lg font-medium text-neutral-900">
        {{ props.title }}
      </h3>
      <p class="text-sm font-light text-neutral-600 max-w-sm mx-auto leading-relaxed">
        {{ props.description }}
      </p>
    </div>
    <div v-if="$slots.action" class="pt-2">
      <slot name="action" />
    </div>
  </div>
</template>
