<script setup lang="ts">
interface LandingNavLink {
  label: string;
  href: string;
}

const mobileMenuOpen = ref(false);

const navLinks: LandingNavLink[] = [
  { label: "Tentang & Etika AI", href: "#etika-guardrail" },
  { label: "Layanan AI + BK", href: "#layanan" },
  { label: "Alur Pendampingan", href: "#alur-pendampingan" },
  { label: "Mulai Gratis", href: "#cta-akhir" },
];
</script>

<template>
  <header
    class="fixed top-0 inset-x-0 z-50 bg-canvas border-b border-neutral-900"
  >
    <div
      class="h-14 md:h-16 max-w-6xl mx-auto px-4 md:px-6 lg:px-8 flex items-center justify-between gap-4"
    >
      <!-- Brand Lockup -->
      <NuxtLink
        to="/"
        class="inline-flex items-center gap-2.5 min-h-11 group shrink-0"
        @click="mobileMenuOpen = false"
      >
        <span
          class="w-8 h-8 bg-neutral-900 md:bg-white text-white md:text-neutral-900 border border-neutral-900 rounded-sm shadow-brutal-sm flex items-center justify-center font-mono text-xs font-bold tracking-wider shrink-0"
        >
          FP
        </span>
        <div class="flex flex-col">
          <span
            class="text-base md:text-lg font-semibold tracking-tight text-neutral-900 leading-none group-hover:text-sky-700 transition-colors"
          >
            FuturePath
          </span>
        </div>
      </NuxtLink>

      <!-- Desktop Anchor Navigation -->
      <nav
        aria-label="Navigasi halaman utama"
        class="hidden lg:flex items-center gap-7 text-sm font-normal text-neutral-600"
      >
        <a
          v-for="link in navLinks"
          :key="link.href"
          :href="link.href"
          class="hover:text-neutral-900 hover:underline underline-offset-4 transition-colors"
        >
          {{ link.label }}
        </a>
      </nav>

      <!-- Mobile Quick Login & Drawer Toggle -->
      <div class="md:hidden flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          class="min-h-11 min-w-11 inline-flex items-center justify-center bg-white text-neutral-900 border border-neutral-900 rounded-md hover:bg-subtle transition-colors"
          aria-label="Buka atau tutup menu navigasi"
          :aria-expanded="mobileMenuOpen"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <Icon
            :name="mobileMenuOpen ? 'lucide:x' : 'lucide:menu'"
            class="w-5 h-5"
          />
        </button>
      </div>
    </div>

    <!-- Mobile Dropdown Navigation -->
    <div
      v-if="mobileMenuOpen"
      class="md:hidden bg-white border-t border-neutral-900"
    >
      <div class="px-4 py-4 flex flex-col gap-2">
        <a
          v-for="link in navLinks"
          :key="link.href"
          :href="link.href"
          class="min-h-11 px-3 py-2 flex items-center justify-between text-sm font-normal text-neutral-900 border border-neutral-300 rounded-md hover:bg-subtle transition-colors"
          @click="mobileMenuOpen = false"
        >
          <span>{{ link.label }}</span>
          <Icon name="lucide:arrow-right" class="w-4 h-4 text-neutral-500" />
        </a>

        <div class="grid grid-cols-2 gap-2.5 pt-2 border-t border-neutral-300">
          <NuxtLink
            to="/login"
            class="min-h-11 px-3 py-2 bg-white hover:bg-subtle text-neutral-900 text-sm font-medium border border-neutral-900 rounded-md inline-flex items-center justify-center transition-colors"
            @click="mobileMenuOpen = false"
          >
            Masuk
          </NuxtLink>
          <NuxtLink
            to="/register"
            class="min-h-11 px-3 py-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal-sm inline-flex items-center justify-center transition-all"
            @click="mobileMenuOpen = false"
          >
            Daftar Siswa
          </NuxtLink>
        </div>
      </div>
    </div>
  </header>
</template>
