<script setup lang="ts">
interface Props {
  questionCount?: number
}

const props = withDefaults(defineProps<Props>(), {
  questionCount: 5,
})
</script>

<template>
  <div class="space-y-5">
    <!-- Status Banner -->
    <div class="bg-amber-50 border border-neutral-900 rounded-md px-4 py-3 flex items-center gap-3">
      <Icon name="lucide:loader-2" class="w-4 h-4 text-amber-900 animate-spin shrink-0" />
      <p class="font-mono text-xs text-amber-900 uppercase tracking-wider">
        MENGEVALUASI JAWABAN WAWANCARA DENGAN AI...
      </p>
    </div>

    <!-- Metric Strip Skeleton -->
    <div class="grid grid-cols-1 md:grid-cols-3 bg-white border border-neutral-900 rounded-md divide-y md:divide-y-0 md:divide-x divide-neutral-900">
      <div v-for="i in 3" :key="i" class="p-5 space-y-3 animate-pulse">
        <div class="h-3 w-28 bg-subtle rounded-sm" />
        <div class="h-8 w-20 bg-neutral-200 rounded-sm" />
        <div class="h-3 w-36 bg-subtle rounded-sm" />
      </div>
    </div>

    <!-- Summary Skeleton -->
    <div class="p-5 bg-white border border-neutral-900 rounded-md space-y-3 animate-pulse">
      <div class="h-3.5 w-32 bg-neutral-200 rounded-sm" />
      <div class="space-y-2">
        <div class="h-3.5 w-full bg-subtle rounded-sm" />
        <div class="h-3.5 w-5/6 bg-subtle rounded-sm" />
        <div class="h-3.5 w-2/3 bg-subtle rounded-sm" />
      </div>
    </div>

    <!-- Feedback Items Skeleton -->
    <div class="space-y-3">
      <div
        v-for="i in props.questionCount"
        :key="i"
        class="p-5 bg-white border border-neutral-900 rounded-md space-y-3 animate-pulse"
      >
        <div class="flex items-center justify-between gap-4">
          <div class="h-4 w-3/4 bg-neutral-200 rounded-sm" />
          <div class="h-6 w-16 bg-subtle rounded-sm border border-neutral-300 shrink-0" />
        </div>
        <div class="h-3 w-2/3 bg-subtle rounded-sm" />
        <div class="h-3.5 w-full bg-subtle rounded-sm" />
      </div>
    </div>
  </div>
</template>
