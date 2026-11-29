<template>
  <div class="min-h-screen">
    <SessionExpiredModal />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
const { init } = useDarkMode()
const { initAuthListener } = useSessionGuard()

onMounted(() => {
  init()
  initAuthListener()
})
</script>
