<script setup lang="ts">
interface FooterLink {
  label: string;
  to?: string;
  href?: string;
}

interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

const currentYear = new Date().getFullYear();

const footerColumns: FooterColumn[] = [
  {
    heading: "Navigasi Siswa",
    links: [
      { label: "Daftar Akun", to: "/register" },
      { label: "Konsultasi Karir & Studi", href: "#layanan" },
      { label: "Simulasi Wawancara STAR", href: "#layanan" },
    ],
  },
  {
    heading: "Portal Guru BK",
    links: [
      { label: "Masuk Portal Konselor", to: "/login" },
      { label: "Validasi Saran AI", href: "#etika-guardrail" },
      { label: "Alur Pendampingan BK", href: "#alur-pendampingan" },
    ],
  },
  {
    heading: "Ekosistem",
    links: [
      { label: "Peta Karir Vokasi SMK", href: "#layanan" },
      { label: "Eksplorasi Jurusan Kuliah", href: "#layanan" },
      { label: "Persiapan Beasiswa KIP-K", href: "#layanan" },
    ],
  },
  {
    heading: "Legal & Etika",
    links: [
      { label: "Perlindungan Data Siswa", href: "#etika-guardrail" },
      { label: "Protokol Anti-Halusinasi AI", href: "#etika-guardrail" },
      { label: "Permendikbudristek 111/2014", href: "#etika-guardrail" },
    ],
  },
];
</script>

<template>
  <div>
    <!-- Institutional Footer (UI0 Tablet & Desktop + Accessible on Mobile) -->
    <footer
      class="w-full bg-white border-t border-neutral-900 mt-auto pb-20 md:pb-0"
    >
      <div class="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 pt-10 pb-8">
        <!-- Brand & Trust Badges Row -->
        <div
          class="flex flex-col md:flex-row justify-between items-start md:items-center gap-5 pb-6 border-b border-neutral-900"
        >
          <div class="space-y-2 max-w-xl">
            <div class="flex items-center gap-2">
              <span
                class="w-7 h-7 bg-canvas border border-neutral-900 rounded-sm font-mono text-xs font-bold flex items-center justify-center shrink-0"
              >
                FP
              </span>
              <span
                class="text-base font-semibold tracking-tight text-neutral-900"
              >
                FuturePath
              </span>
            </div>
            <p
              class="text-xs sm:text-sm font-light text-neutral-600 leading-relaxed"
            >
              Platform navigasi masa depan siswa SMA/SMK berbasis kolaborasi
              kecerdasan buatan terkurasi dan supervisi etis Guru Bimbingan
              Konseling (BK).
            </p>
          </div>
        </div>

        <!-- 4-Column Modular Directory -->
        <div
          class="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 py-8 border-b border-neutral-900"
        >
          <div
            v-for="column in footerColumns"
            :key="column.heading"
            class="flex flex-col gap-2"
          >
            <span
              class="font-mono text-xs uppercase tracking-wider text-neutral-500"
            >
              {{ column.heading }}
            </span>

            <template v-for="link in column.links" :key="link.label">
              <NuxtLink
                v-if="link.to"
                :to="link.to"
                class="text-xs sm:text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                {{ link.label }}
              </NuxtLink>
              <a
                v-else
                :href="link.href"
                class="text-xs sm:text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                {{ link.label }}
              </a>
            </template>
          </div>
        </div>

        <div
          class="pt-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 font-mono text-xs text-neutral-500"
        >
          <p>
            © {{ currentYear }} FuturePath Indonesia. Seluruh hak cipta
            dilindungi.
          </p>
        </div>
      </div>
    </footer>
  </div>
</template>
