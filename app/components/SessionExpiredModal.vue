<script setup lang="ts">
const { isSessionExpired, performLogout } = useSessionGuard()

async function handleLogin() {
  await performLogout()
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-150"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-150"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isSessionExpired"
        id="session-expired-modal-backdrop"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/50"
      >
        <div
          id="session-expired-modal"
          class="w-full max-w-md bg-white border border-neutral-900 rounded-md p-6 md:p-8 shadow-brutal space-y-5"
        >
          <div class="flex items-center justify-between border-b border-neutral-900 pb-3">
            <span class="font-mono text-xs font-medium uppercase tracking-wider px-2 py-0.5 bg-amber-100 text-amber-900 border border-neutral-900 rounded-sm">
              KEAMANAN SESI
            </span>
            <Icon name="lucide:lock" class="w-5 h-5 text-neutral-900" />
          </div>

          <div class="space-y-2">
            <h2 class="text-xl font-medium tracking-tight text-neutral-900">
              Sesi Login Berakhir
            </h2>
            <p class="text-sm font-light text-neutral-600 leading-relaxed">
              Demi menjaga privasi data bimbingan konseling dan riwayat sesimu, silakan masuk kembali ke akun FuturePath.
            </p>
          </div>

          <button
            id="session-expired-login-btn"
            type="button"
            class="w-full inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
            @click="handleLogin"
          >
            <Icon name="lucide:log-in" class="w-4 h-4" />
            <span>Login Kembali</span>
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
