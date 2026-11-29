<script setup lang="ts">
import type { NuxtError } from "#app";

interface Props {
  error: NuxtError;
}

interface ErrorPresentation {
  code: string;
  badge: string;
  badgeClass: string;
  icon: string;
  iconBoxClass: string;
  title: string;
  description: string;
}

const props = defineProps<Props>();
const user = useSupabaseUser();

const statusCode = computed(() => props.error?.statusCode || 500);

const errorInfo = computed<ErrorPresentation>(() => {
  if (statusCode.value === 404) {
    return {
      code: "404",
      badge: "TIDAK DITEMUKAN",
      badgeClass: "bg-sky-100 text-sky-900",
      icon: "lucide:compass",
      iconBoxClass: "bg-sky-100 text-sky-800",
      title: "Halaman Tidak Ditemukan",
      description:
        "Sepertinya tautan yang kamu buka sudah berpindah atau tidak tersedia. Mari kembali ke jalur utama FuturePath untuk melanjutkan eksplorasi.",
    };
  }

  if (statusCode.value === 403) {
    return {
      code: "403",
      badge: "AKSES DIBATASI",
      badgeClass: "bg-amber-100 text-amber-900",
      icon: "lucide:shield-alert",
      iconBoxClass: "bg-amber-100 text-amber-900",
      title: "Akses ke Halaman Ini Dibatasi",
      description:
        "Akun yang sedang aktif belum memiliki izin untuk membuka halaman ini. Pastikan kamu masuk menggunakan peran akun yang sesuai.",
    };
  }

  if (statusCode.value === 401) {
    return {
      code: "401",
      badge: "SESI BERAKHIR",
      badgeClass: "bg-amber-100 text-amber-900",
      icon: "lucide:lock",
      iconBoxClass: "bg-amber-100 text-amber-900",
      title: "Sesi Masuk Sudah Berakhir",
      description:
        "Demi keamanan data bimbingan dan riwayat konsultasimu, silakan masuk kembali ke akun FuturePath.",
    };
  }

  return {
    code: String(statusCode.value),
    badge: "GANGGUAN SISTEM",
    badgeClass: "bg-rose-100 text-rose-900",
    icon: "lucide:alert-triangle",
    iconBoxClass: "bg-rose-100 text-rose-900",
    title: "Terjadi Kendala Sementara",
    description:
      "Sistem mengalami gangguan saat memuat halaman ini. Tenang saja, datamu tetap aman—coba muat ulang halaman atau kembali ke beranda.",
  };
});

const errorReferenceText = computed(() => {
  if (props.error?.url) {
    return `PATH: ${props.error.url}`;
  }
  if (props.error?.statusMessage) {
    return props.error.statusMessage.toUpperCase();
  }
  return "FUTUREPATH ERROR HANDLER";
});

useSeoMeta({
  title: () =>
    `${errorInfo.value.code} - ${errorInfo.value.title} | FuturePath`,
  robots: "noindex, nofollow",
});

function handleGoPrimary() {
  if (statusCode.value === 401) {
    clearError({ redirect: "/login" });
    return;
  }
  clearError({ redirect: user.value ? "/dashboard" : "/" });
}

function handleGoHome() {
  clearError({ redirect: "/" });
}

function handleRetry() {
  if (import.meta.client) {
    window.location.reload();
    return;
  }
  clearError();
}
</script>

<template>
  <div class="min-h-screen bg-canvas text-ink font-sans flex flex-col">
    <!-- Minimal Institutional Topbar -->
    <header class="w-full bg-white border-b border-neutral-900">
      <div
        class="h-14 max-w-5xl mx-auto px-4 md:px-6 flex items-center justify-between gap-3"
      >
        <button
          type="button"
          class="inline-flex items-center gap-2.5 min-h-11 group"
          @click="handleGoHome"
        >
          <span
            class="w-8 h-8 bg-sky-600 text-white border border-neutral-900 rounded-sm shadow-brutal-sm flex items-center justify-center font-mono text-xs font-bold shrink-0"
          >
            FP
          </span>
          <span
            class="text-base font-semibold tracking-tight text-neutral-900 group-hover:text-sky-700 transition-colors"
          >
            FuturePath
          </span>
        </button>
      </div>
    </header>

    <!-- Main Centered Error Card -->
    <main
      class="flex-1 flex items-center justify-center px-4 py-10 md:px-6 md:py-16"
    >
      <div class="w-full max-w-xl mx-auto space-y-4">
        <!-- Zen Neo-Brutalism Error Container -->
        <section
          class="bg-white border border-neutral-900 rounded-md shadow-brutal overflow-hidden"
        >
          <!-- Status Code Strip -->
          <div
            class="px-5 py-4 md:px-7 md:py-5 bg-subtle border-b border-neutral-900 flex items-center justify-between gap-4"
          >
            <div class="space-y-1">
              <span
                class="block font-mono text-xs uppercase tracking-wider text-neutral-500"
              >
                KODE KESALAHAN
              </span>
              <p
                class="font-mono text-4xl sm:text-5xl font-semibold tracking-tight text-neutral-900 leading-none"
              >
                {{ errorInfo.code }}
              </p>
            </div>

            <div
              :class="[
                'w-12 h-12 rounded-md border border-neutral-900 shadow-brutal-sm flex items-center justify-center shrink-0',
                errorInfo.iconBoxClass,
              ]"
            >
              <Icon :name="errorInfo.icon" class="w-6 h-6" />
            </div>
          </div>

          <!-- Editorial Body -->
          <div class="p-5 md:p-7 space-y-4">
            <h1
              class="text-xl md:text-2xl font-medium tracking-tight text-neutral-900 leading-snug"
            >
              {{ errorInfo.title }}
            </h1>

            <p
              class="text-sm md:text-base font-light text-neutral-600 leading-relaxed"
            >
              {{ errorInfo.description }}
            </p>

            <!-- Technical Reference Strip -->
            <div
              class="p-3 bg-canvas border border-neutral-300 rounded-sm flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-neutral-600"
            >
              <span class="truncate max-w-full">
                {{ errorReferenceText }}
              </span>
              <span class="text-neutral-500 shrink-0">
                SISTEM TERLINDUNGI
              </span>
            </div>
          </div>

          <!-- Action Footer -->
          <div
            class="px-5 py-4 md:px-7 bg-subtle border-t border-neutral-900 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
          >
            <button
              type="button"
              class="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
              @click="handleGoPrimary"
            >
              <Icon
                :name="
                  statusCode === 401
                    ? 'lucide:log-in'
                    : user
                      ? 'lucide:layout-dashboard'
                      : 'lucide:home'
                "
                class="w-4 h-4 shrink-0"
              />
              <span>
                {{
                  statusCode === 401
                    ? "Masuk Kembali"
                    : user
                      ? "Kembali ke Dashboard"
                      : "Kembali ke Beranda"
                }}
              </span>
            </button>

            <button
              v-if="statusCode >= 500"
              type="button"
              class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 bg-white hover:bg-canvas text-neutral-900 text-sm font-normal border border-neutral-900 rounded-md transition-colors"
              @click="handleRetry"
            >
              <Icon name="lucide:rotate-ccw" class="w-4 h-4 shrink-0" />
              <span>Muat Ulang</span>
            </button>

            <button
              v-else-if="user"
              type="button"
              class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 bg-white hover:bg-canvas text-neutral-900 text-sm font-normal border border-neutral-900 rounded-md transition-colors"
              @click="handleGoHome"
            >
              <Icon name="lucide:home" class="w-4 h-4 shrink-0" />
              <span>Ke Beranda</span>
            </button>
          </div>
        </section>
      </div>
    </main>

    <!-- Minimal Footer Note -->
    <footer class="py-4 px-4 text-center border-t border-neutral-300 bg-white">
      <p class="font-mono text-xs text-neutral-500">
        FuturePath • Bimbingan Karir &amp; Konseling Siswa SMA/SMK
      </p>
    </footer>
  </div>
</template>
