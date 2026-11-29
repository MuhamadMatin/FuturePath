<script setup lang="ts"></script>

<template>
  <div class="min-h-screen bg-canvas text-ink font-sans flex flex-col">
    <Navbar />

    <main class="flex-1 w-full pt-14 md:pt-16 pb-24 md:pb-0">
      <slot />
    </main>

    <Footer />
  </div>
</template>
