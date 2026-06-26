<template>
  <div
    :class="[
      'bg-white/70 backdrop-blur-md border border-white/40 rounded-2xl shadow-lg shadow-slate-200/50',
      'dark:bg-dark-card/70 dark:border-dark-border/40 dark:shadow-black/30',
      $attrs.class
    ]"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })
</script>
