<script setup lang="ts">
definePageMeta({ layout: false });

useSeoMeta({
  title: "Konfirmasi Akun - FuturePath",
  description:
    "Mengonfirmasi akun FuturePath kamu. Tunggu sebentar, kamu akan diarahkan ke dashboard.",
  robots: "noindex, nofollow",
});

const user = useSupabaseUser();
const { resolveHomeRoute } = useUserRole();
const isRedirecting = ref(false);

watch(
  user,
  async (val) => {
    if (val && !isRedirecting.value) {
      isRedirecting.value = true;
      const homeRoute = await resolveHomeRoute(true);
      await navigateTo(homeRoute, { replace: true });
    }
  },
  { immediate: true },
);
</script>

<template>
  <div
    class="min-h-screen flex items-center justify-center bg-canvas text-ink px-4"
  >
    <div
      class="w-full max-w-sm bg-white border border-neutral-900 rounded-md p-6 shadow-brutal-sm text-center space-y-4"
    >
      <div
        class="w-12 h-12 mx-auto bg-sky-600 text-white border border-neutral-900 rounded-sm shadow-brutal-sm flex items-center justify-center"
      >
        <Icon name="lucide:loader-2" class="w-6 h-6 animate-spin" />
      </div>
      <div class="space-y-1">
        <h1 class="text-lg font-semibold text-neutral-900">
          Mengonfirmasi akun...
        </h1>
        <p class="text-sm font-light text-neutral-600">
          Tunggu sebentar, kamu akan diarahkan ke ruang kerja sesuai peranmu.
        </p>
      </div>
    </div>
  </div>
</template>
