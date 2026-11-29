<script setup lang="ts">
interface LoginFeatureItem {
  index: string;
  title: string;
  description: string;
  icon: string;
}

type LoginPortalRole = "student" | "teacher";

definePageMeta({
  layout: false,
  middleware: ["auth"],
});

useSeoMeta({
  title: "Masuk Akun - Lanjut Cari Karir Impianmu di FuturePath",
  description:
    "Login ke akun FuturePath buat ngelanjutin tes minat bakat, cek hasil simulasi interview, atau mulai konsultasi karir lagi. Gratis untuk siswa SMA dan SMK.",
  ogTitle: "Masuk ke FuturePath - Platform Karir AI untuk Siswa",
  ogDescription:
    "Masuk ke akunmu dan lanjutkan perjalanan karirmu. Konsultasi AI, simulasi interview, dan banyak lagi menunggu!",
  ogUrl: "/login",
  twitterTitle: "Masuk ke FuturePath",
  twitterDescription:
    "Login dan lanjutkan konsultasi karir, simulasi interview, serta tes minat bakatmu di FuturePath.",
});

const supabase = useSupabaseClient();
const loading = ref(false);
const errorMsg = ref("");
const forgotInfoVisible = ref(false);
const loginType = ref<"email" | "google" | "">("");
const selectedRole = ref<LoginPortalRole>("student");
const rememberSession = ref(true);
const showPassword = ref(false);

const form = reactive({
  email: "",
  password: "",
});

const featureItems: LoginFeatureItem[] = [
  {
    index: "01 /",
    title: "RUANG CURHAT AI AMAN",
    description:
      "Eksplorasi kegelisahan akademik dan karir dengan respons awal AI serta pendampingan Guru BK.",
    icon: "lucide:brain",
  },
  {
    index: "02 /",
    title: "SIMULASI WAWANCARA TERSTRUKTUR",
    description:
      "Latihan tanya jawab kerja dan beasiswa dengan evaluasi skor metode STAR yang terukur.",
    icon: "lucide:mic",
  },
  {
    index: "03 /",
    title: "DATA PRIBADI TERLINDUNGI",
    description:
      "Kerahasiaan konseling mematuhi standar etika layanan BK sekolah dan Permendikbudristek No. 111 Tahun 2014.",
    icon: "lucide:shield-check",
  },
];

const isStudentRole = computed(() => selectedRole.value === "student");

const roleMeta = computed(() => {
  if (isStudentRole.value) {
    return {
      modeTag: "MODE: SISWA",
      modeDesc:
        "Akses modul rekomendasi karir, studi lanjut, dan latihan wawancara.",
      emailLabel: "Email Siswa",
      emailBadge: "[AKUN SISWA]",
      emailPlaceholder: "contoh: rian.saputra@student.sch.id",
      submitLabel: "Masuk ke Dashboard Siswa",
    };
  }
  return {
    modeTag: "MODE: GURU BK",
    modeDesc:
      "Akses panel peninjauan sesi siswa, validasi saran, dan bimbingan BK.",
    emailLabel: "Email Resmi Guru BK",
    emailBadge: "[PORTAL KONSELOR]",
    emailPlaceholder: "contoh: guru.bk@sekolah.sch.id",
    submitLabel: "Masuk ke Portal Guru BK",
  };
});

const isFormValid = computed(() => {
  return form.email.trim().length > 0 && form.password.length >= 6;
});

async function handleLogin() {
  if (!isFormValid.value) return;
  loading.value = true;
  errorMsg.value = "";
  forgotInfoVisible.value = false;
  loginType.value = "email";

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });

    if (error) {
      if (error.message.includes("Invalid login credentials")) {
        errorMsg.value = "Email atau kata sandi yang Anda masukkan salah.";
      } else if (
        error.message.includes("Email not confirmed") ||
        error.message.includes("email_not_confirmed")
      ) {
        errorMsg.value =
          "Email belum diverifikasi. Silakan cek inbox atau folder Spam untuk tautan konfirmasi.";
      } else if (error.message.includes("Invalid email")) {
        errorMsg.value = "Format email tidak valid.";
      } else {
        errorMsg.value = error.message;
      }
      loading.value = false;
      loginType.value = "";
    } else {
      await navigateTo("/dashboard");
    }
  } catch {
    errorMsg.value = "Terjadi kesalahan. Silakan coba lagi.";
    loading.value = false;
    loginType.value = "";
  }
}

async function loginWithGoogle() {
  loading.value = true;
  errorMsg.value = "";
  forgotInfoVisible.value = false;
  loginType.value = "google";

  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/confirm`,
      },
    });
    if (error) {
      errorMsg.value = "Gagal masuk dengan Google. Silakan coba lagi.";
      loading.value = false;
      loginType.value = "";
    }
  } catch {
    errorMsg.value = "Terjadi kesalahan. Silakan coba lagi.";
    loading.value = false;
    loginType.value = "";
  }
}
</script>

<template>
  <div
    class="min-h-screen bg-canvas text-ink font-sans flex flex-col justify-center"
  >
    <main class="w-full max-w-7xl mx-auto px-4 py-6 md:px-6 md:py-12 lg:px-8">
      <!-- Top Minimal Brand Bar (Mobile & Tablet) -->
      <div
        class="mb-6 flex items-center justify-between md:max-w-lg md:mx-auto lg:hidden"
      >
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-2.5 min-h-11 group"
        >
          <span
            class="w-9 h-9 bg-sky-600 text-white border border-neutral-900 rounded-sm shadow-brutal-sm flex items-center justify-center font-mono text-xs font-bold shrink-0"
          >
            FP
          </span>
          <span
            class="text-base font-semibold tracking-tight text-neutral-900 group-hover:text-sky-700 transition-colors"
          >
            FuturePath
          </span>
        </NuxtLink>

        <NuxtLink
          to="/"
          class="inline-flex items-center gap-1 min-h-11 px-2.5 font-mono text-xs uppercase text-neutral-600 hover:text-neutral-900 transition-colors"
        >
          <Icon name="lucide:arrow-left" class="w-3.5 h-3.5" />
          <span>Beranda</span>
        </NuxtLink>
      </div>

      <!-- Responsive Grid: Mobile Stacked (UI1) -> Tablet Centered Card (UI2) -> Desktop Split 7/5 (UI3) -->
      <div
        class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
      >
        <!-- Left Column: Desktop Editorial & Institutional Trust Framing (UI3) -->
        <section class="hidden lg:flex lg:col-span-7 flex-col space-y-6">
          <NuxtLink
            to="/"
            class="inline-flex items-center gap-2.5 self-start min-h-11 group"
          >
            <span
              class="w-10 h-10 bg-sky-600 text-white border border-neutral-900 rounded-sm shadow-brutal-sm flex items-center justify-center font-mono text-xs font-bold shrink-0"
            >
              FP
            </span>
            <div class="flex flex-col">
              <span
                class="text-base font-semibold tracking-tight text-neutral-900 uppercase leading-none group-hover:text-sky-700 transition-colors"
              >
                FuturePath
              </span>
              <span
                class="font-mono text-xs text-neutral-500 uppercase mt-1 leading-none"
              >
                Portal Bimbingan &amp; Karir Siswa
              </span>
            </div>
          </NuxtLink>

          <div class="space-y-3">
            <h1
              class="text-3xl xl:text-4xl font-semibold tracking-tight text-neutral-900 leading-tight"
            >
              Bimbingan Masa Depan Terarah &amp; Terlindungi
            </h1>
            <p
              class="text-base font-light text-neutral-600 leading-relaxed max-w-2xl"
            >
              Akses instan ke ruang konsultasi AI yang aman, eksplorasi karir,
              persiapan studi lanjut, dan simulasi wawancara kerja maupun
              beasiswa dengan pendampingan Guru BK sekolah.
            </p>
          </div>

          <!-- Unified 2-Cell Status Strip -->
          <div
            class="bg-white border border-neutral-900 rounded-md grid grid-cols-2 divide-x divide-neutral-900 overflow-hidden shadow-brutal-sm"
          >
            <div class="p-4 flex flex-col justify-between gap-2">
              <span
                class="font-mono text-xs uppercase tracking-wider text-neutral-500"
              >
                VERIFIKASI BK
              </span>
              <span class="font-mono text-sm font-semibold text-neutral-900">
                100% SEKOLAH MITRA
              </span>
            </div>

            <div class="p-4 flex flex-col justify-between gap-2">
              <span
                class="font-mono text-xs uppercase tracking-wider text-neutral-500"
              >
                AKSES SISWA
              </span>
              <div class="flex items-baseline gap-1.5">
                <span class="font-mono text-lg font-bold text-sky-700">
                  100%
                </span>
                <span class="font-mono text-xs font-medium text-neutral-600">
                  GRATIS
                </span>
              </div>
            </div>
          </div>

          <!-- Three Editorial Feature Cards -->
          <div class="grid grid-cols-1 gap-3 pt-1">
            <article
              v-for="item in featureItems"
              :key="item.index"
              class="bg-white border border-neutral-900 rounded-md p-4 hover:bg-subtle transition-colors"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="space-y-1">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-xs font-bold text-sky-700">
                      {{ item.index }}
                    </span>
                    <h2
                      class="font-mono text-xs font-semibold text-neutral-900 uppercase tracking-wider"
                    >
                      {{ item.title }}
                    </h2>
                  </div>
                  <p
                    class="text-sm font-light text-neutral-600 leading-relaxed"
                  >
                    {{ item.description }}
                  </p>
                </div>
                <Icon
                  :name="item.icon"
                  class="w-5 h-5 text-sky-700 shrink-0 mt-0.5"
                />
              </div>
            </article>
          </div>
        </section>

        <!-- Right Column / Main Form Container (UI1 Mobile -> UI2 Tablet Card -> UI3 Desktop Card) -->
        <section
          class="lg:col-span-5 w-full md:max-w-lg md:mx-auto lg:max-w-none"
        >
          <div
            class="flex flex-col space-y-5 md:bg-white md:border md:border-neutral-900 md:rounded-md md:p-8 md:shadow-brutal-sm"
          >
            <!-- Form Heading -->
            <header class="space-y-1">
              <div class="flex items-center gap-2">
                <Icon
                  name="lucide:lock"
                  class="hidden md:inline-block lg:hidden w-5 h-5 text-sky-700 shrink-0"
                />
                <h1
                  class="text-2xl lg:text-xl font-semibold tracking-tight text-neutral-900"
                >
                  Masuk ke Portal FuturePath
                </h1>
              </div>
              <p class="text-sm font-light text-neutral-600 leading-relaxed">
                Gunakan email terdaftar untuk mengakses ruang bimbingan karir
                dan konseling terpadu.
              </p>
            </header>

            <!-- Role Switcher Tabs (UI1-UI3) -->
            <div class="space-y-2.5">
              <span
                class="hidden md:block lg:hidden font-mono text-xs uppercase tracking-wider text-neutral-500"
              >
                01.1 / TENTUKAN PERAN AKUN
              </span>
              <div
                class="grid grid-cols-2 gap-1.5 p-1 bg-subtle border border-neutral-900 rounded-md"
                role="tablist"
                aria-label="Pilih peran portal masuk"
              >
                <button
                  type="button"
                  role="tab"
                  :aria-selected="isStudentRole"
                  :class="[
                    'min-h-11 flex items-center justify-center gap-1.5 px-3 py-2 rounded text-xs sm:text-sm font-medium transition-colors',
                    isStudentRole
                      ? 'bg-neutral-900 text-white border border-neutral-900'
                      : 'bg-white text-neutral-900 border border-neutral-900 hover:bg-subtle',
                  ]"
                  @click="selectedRole = 'student'"
                >
                  <Icon name="lucide:graduation-cap" class="w-4 h-4 shrink-0" />
                  <span class="truncate">Siswa SMA/SMK</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  :aria-selected="!isStudentRole"
                  :class="[
                    'min-h-11 flex items-center justify-center gap-1.5 px-3 py-2 rounded text-xs sm:text-sm font-medium transition-colors',
                    !isStudentRole
                      ? 'bg-neutral-900 text-white border border-neutral-900'
                      : 'bg-white text-neutral-900 border border-neutral-900 hover:bg-subtle',
                  ]"
                  @click="selectedRole = 'teacher'"
                >
                  <Icon name="lucide:shield-check" class="w-4 h-4 shrink-0" />
                  <span class="truncate">Guru BK / Konselor</span>
                </button>
              </div>

              <!-- Mobile Role Context Micro-Indicator (UI1) -->
              <div
                class="md:hidden flex items-center gap-2.5 px-3 py-2 bg-white border border-neutral-900 rounded-md shadow-brutal-sm"
              >
                <span
                  class="font-mono text-xs font-medium px-2 py-0.5 rounded-sm bg-subtle text-neutral-700 border border-neutral-300 shrink-0"
                >
                  {{ roleMeta.modeTag }}
                </span>
                <span class="text-xs text-neutral-600 truncate">
                  {{ roleMeta.modeDesc }}
                </span>
              </div>
            </div>

            <!-- Login Form -->
            <form class="space-y-4" @submit.prevent="handleLogin">
              <!-- Email Field -->
              <div class="space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <label
                    for="login-email"
                    class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
                  >
                    {{ roleMeta.emailLabel }}
                  </label>
                  <span
                    class="font-mono text-xs px-1.5 py-0.5 bg-subtle border border-neutral-300 rounded-sm text-neutral-600 shrink-0"
                  >
                    {{ roleMeta.emailBadge }}
                  </span>
                </div>

                <div class="relative flex items-center">
                  <input
                    id="login-email"
                    v-model="form.email"
                    type="email"
                    autocomplete="email"
                    :placeholder="roleMeta.emailPlaceholder"
                    required
                    :disabled="loading"
                    class="w-full min-h-11 pl-3.5 pr-10 py-2.5 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1 transition-all disabled:bg-subtle disabled:opacity-60"
                  />
                  <Icon
                    name="lucide:mail"
                    class="w-4 h-4 text-neutral-500 absolute right-3.5 pointer-events-none"
                  />
                </div>
              </div>

              <!-- Password Field -->
              <div class="space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <label
                    for="login-password"
                    class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
                  >
                    Kata Sandi
                  </label>
                  <span class="font-mono text-xs text-neutral-500 uppercase">
                    MIN. 6 KARAKTER
                  </span>
                </div>

                <div class="relative flex items-center">
                  <input
                    id="login-password"
                    v-model="form.password"
                    :type="showPassword ? 'text' : 'password'"
                    autocomplete="current-password"
                    placeholder="Masukkan kata sandi"
                    required
                    :disabled="loading"
                    class="w-full min-h-11 pl-3.5 pr-12 py-2.5 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1 transition-all disabled:bg-subtle disabled:opacity-60"
                  />
                  <button
                    type="button"
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                    class="absolute right-0 min-h-11 min-w-11 flex items-center justify-center text-neutral-500 hover:text-neutral-900 transition-colors"
                    @click="showPassword = !showPassword"
                  >
                    <Icon
                      :name="showPassword ? 'lucide:eye-off' : 'lucide:eye'"
                      class="w-4 h-4"
                    />
                  </button>
                </div>
              </div>

              <!-- Remember Session & Forgot Password Row -->
              <div class="flex items-center justify-between gap-2 pt-0.5">
                <label
                  class="inline-flex items-center gap-2 cursor-pointer select-none"
                >
                  <input
                    v-model="rememberSession"
                    type="checkbox"
                    class="w-4 h-4 rounded-sm border border-neutral-900 text-sky-600 accent-neutral-900 focus:ring-sky-600 cursor-pointer"
                  />
                  <span class="text-xs sm:text-sm text-neutral-700">
                    Ingat sesi perangkat
                  </span>
                </label>

                <button
                  type="button"
                  class="text-xs font-mono font-medium text-sky-700 hover:underline underline-offset-2"
                  @click="forgotInfoVisible = !forgotInfoVisible"
                >
                  Lupa Kata Sandi?
                </button>
              </div>

              <!-- Forgot Password Help Notice -->
              <div
                v-if="forgotInfoVisible"
                class="p-3 bg-subtle border border-neutral-900 rounded-md text-xs text-neutral-700 leading-relaxed"
              >
                Jika lupa kata sandi, silakan masuk menggunakan akun Google yang
                terhubung atau hubungi Guru BK / admin sekolah untuk reset akun.
              </div>

              <!-- Error Alert -->
              <div
                v-if="errorMsg"
                role="alert"
                class="p-3 bg-rose-50 border border-neutral-900 rounded-md text-xs sm:text-sm text-rose-900 flex items-start gap-2"
              >
                <Icon
                  name="lucide:alert-circle"
                  class="w-4 h-4 shrink-0 mt-0.5"
                />
                <span>{{ errorMsg }}</span>
              </div>

              <!-- Primary Tactile CTA -->
              <button
                type="submit"
                :disabled="loading || !isFormValid"
                class="w-full min-h-11 px-4 py-3 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Icon
                  v-if="loading && loginType === 'email'"
                  name="lucide:loader-2"
                  class="w-4 h-4 animate-spin shrink-0"
                />
                <span>
                  {{
                    loading && loginType === "email"
                      ? "Memverifikasi..."
                      : roleMeta.submitLabel
                  }}
                </span>
                <Icon
                  v-if="!(loading && loginType === 'email')"
                  name="lucide:arrow-right"
                  class="w-4 h-4 shrink-0"
                />
              </button>
            </form>

            <!-- Structural Divider -->
            <div class="flex items-center gap-3">
              <div class="flex-1 border-t border-neutral-300" />
              <span
                class="font-mono text-xs text-neutral-500 uppercase tracking-wider shrink-0"
              >
                Atau masuk dengan
              </span>
              <div class="flex-1 border-t border-neutral-300" />
            </div>

            <!-- Google OAuth Button -->
            <button
              type="button"
              :disabled="loading"
              class="w-full min-h-11 px-4 py-2.5 bg-white md:bg-subtle hover:bg-subtle md:hover:bg-canvas text-neutral-900 text-xs sm:text-sm font-medium border border-neutral-900 rounded-md active:translate-x-0.5 active:translate-y-0.5 transition-all inline-flex items-center justify-center gap-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
              @click="loginWithGoogle"
            >
              <Icon
                v-if="loading && loginType === 'google'"
                name="lucide:loader-2"
                class="w-4 h-4 animate-spin text-sky-700 shrink-0"
              />
              <svg
                v-else
                class="w-4 h-4 shrink-0"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  fill="#EA4335"
                />
              </svg>
              <span>
                {{
                  loading && loginType === "google"
                    ? "Memproses..."
                    : "Masuk Cepat via Akun Belajar.id / Google"
                }}
              </span>
            </button>

            <!-- Footer Link to Register -->
            <div
              class="pt-3 border-t border-neutral-300 text-center text-xs sm:text-sm text-neutral-600"
            >
              <span>Belum memiliki akun?</span>
              <NuxtLink
                to="/register"
                class="inline-flex items-center gap-1 ml-1 font-semibold text-sky-700 hover:underline underline-offset-2"
              >
                <span>Daftar Akun</span>
                <Icon name="lucide:arrow-right" class="w-3.5 h-3.5" />
              </NuxtLink>
            </div>
            <NuxtLink
              to="/"
              class="mx-auto inline-flex items-center px-2.5 font-mono text-sm uppercase text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              <Icon name="lucide:arrow-left" class="w-3.5 h-3.5" />
              <span>Beranda</span>
            </NuxtLink>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>
