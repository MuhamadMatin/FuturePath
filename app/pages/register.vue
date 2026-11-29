<script setup lang="ts">
interface RegisterPillarItem {
  index: string;
  title: string;
  description: string;
}

interface PasswordStrengthState {
  score: number;
  label: string;
}

definePageMeta({
  layout: false,
  middleware: ["auth"],
});

useSeoMeta({
  title: "Daftar FuturePath - Mulai Siapin Masa Depan Karirmu Sekarang",
  description:
    "Bikin akun gratis di FuturePath. Akses konsultasi karir AI, simulasi interview kerja, dan panduan jurusan kuliah yang dipersonalisasi untuk siswa SMA dan SMK Indonesia.",
  ogTitle: "Daftar Gratis di FuturePath - Bimbingan Karir AI",
  ogDescription:
    "Buat akun dan mulai eksplorasi karirmu. Tes minat bakat, simulasi interview, dan konsultasi AI — semua gratis untuk siswa!",
  ogUrl: "/register",
  twitterTitle: "Daftar Gratis di FuturePath",
  twitterDescription:
    "Gabung FuturePath sekarang! Bimbingan karir AI gratis untuk siswa SMA/SMK: konsultasi, simulasi interview, panduan jurusan.",
});

const supabase = useSupabaseClient();
const loading = ref(false);
const registerType = ref<"email" | "google" | "">("");
const errorMsg = ref("");
const successMsg = ref("");
const showPassword = ref(false);
const agreedToBk = ref(true);

const form = reactive({
  username: "",
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
});

const pillarItems: RegisterPillarItem[] = [
  {
    index: "01",
    title: "PROFIL GROUNDING AI TERPERCAYA",
    description:
      "Data minat, keahlian, dan jurusanmu digunakan sebagai konteks akurat agar rekomendasi AI relevan dan bebas mengarang latar belakang.",
  },
  {
    index: "02",
    title: "PENGAWASAN HUMAN-IN-THE-LOOP",
    description:
      "Respons AI berstatus saran sementara yang dapat ditinjau dan divalidasi langsung oleh Guru BK resmi sekolah sebelum keputusan akhir.",
  },
  {
    index: "03",
    title: "PERLINDUNGAN HUKUM & ETIKA KONSELING",
    description:
      "Kerahasiaan riwayat bimbingan mematuhi standar kode etik layanan BK sekolah dan Permendikbudristek No. 111 Tahun 2014.",
  },
];

const passwordStrength = computed<PasswordStrengthState>(() => {
  const value = form.password;
  if (!value) return { score: 0, label: "" };

  let score = 0;
  if (value.length >= 6) score++;
  if (value.length >= 8 && /[A-Z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  const labels = ["", "Lemah", "Cukup", "Baik", "Kuat"];
  return { score, label: labels[score] || "" };
});

const passwordMismatch = computed(() => {
  return (
    form.confirmPassword.length > 0 && form.password !== form.confirmPassword
  );
});

const passwordMatched = computed(() => {
  return (
    form.confirmPassword.length >= 6 && form.password === form.confirmPassword
  );
});

const isFormValid = computed(() => {
  return (
    form.username.trim().length > 0 &&
    form.fullName.trim().length > 0 &&
    form.email.trim().length > 0 &&
    form.password.length >= 6 &&
    form.password === form.confirmPassword &&
    agreedToBk.value
  );
});

function getStrengthBarClass(step: number): string {
  if (step > passwordStrength.value.score) return "bg-subtle";
  if (passwordStrength.value.score <= 1) return "bg-rose-500";
  if (passwordStrength.value.score <= 2) return "bg-amber-500";
  if (passwordStrength.value.score <= 3) return "bg-sky-600";
  return "bg-emerald-600";
}

function getStrengthTextClass(): string {
  if (passwordStrength.value.score <= 1) return "text-rose-800";
  if (passwordStrength.value.score <= 2) return "text-amber-800";
  if (passwordStrength.value.score <= 3) return "text-sky-800";
  return "text-emerald-800";
}

async function handleRegister() {
  if (!isFormValid.value) return;

  loading.value = true;
  registerType.value = "email";
  errorMsg.value = "";
  successMsg.value = "";

  try {
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          username: form.username,
          full_name: form.fullName,
        },
        emailRedirectTo: `${window.location.origin}/confirm`,
      },
    });

    if (error) {
      if (error.message.includes("already registered")) {
        errorMsg.value =
          "Email ini sudah terdaftar. Silakan gunakan email lain atau masuk ke akunmu.";
      } else if (error.message.includes("invalid")) {
        errorMsg.value =
          "Format email tidak valid. Periksa kembali email yang kamu masukkan.";
      } else if (error.message.includes("password")) {
        errorMsg.value =
          "Kata sandi terlalu lemah. Gunakan minimal 6 karakter dengan kombinasi huruf dan angka.";
      } else {
        errorMsg.value = error.message;
      }
    } else if (data?.session) {
      await navigateTo("/dashboard");
    } else {
      successMsg.value =
        "Registrasi berhasil! Cek inbox email-mu untuk memverifikasi akun. Jika tidak ditemukan, cek folder Spam.";
      form.username = "";
      form.fullName = "";
      form.email = "";
      form.password = "";
      form.confirmPassword = "";
    }
  } catch {
    errorMsg.value = "Terjadi kesalahan. Silakan coba lagi nanti.";
  } finally {
    loading.value = false;
    registerType.value = "";
  }
}

async function registerWithGoogle() {
  loading.value = true;
  registerType.value = "google";
  errorMsg.value = "";
  successMsg.value = "";

  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/confirm`,
      },
    });
    if (error) {
      errorMsg.value = "Gagal mendaftar dengan Google. Silakan coba lagi.";
      loading.value = false;
      registerType.value = "";
    }
  } catch {
    errorMsg.value = "Terjadi kesalahan. Silakan coba lagi.";
    loading.value = false;
    registerType.value = "";
  }
}
</script>

<template>
  <div
    class="min-h-screen bg-canvas text-ink font-sans flex flex-col justify-center"
  >
    <main class="w-full max-w-7xl mx-auto px-4 py-6 md:px-6 md:py-10 lg:px-8">
      <!-- Top Minimal Brand Bar (Mobile & Tablet) -->
      <div
        class="mb-6 flex items-center justify-between md:max-w-xl md:mx-auto lg:hidden"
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

      <!-- Responsive Grid: Mobile Single Column (UI4) -> Tablet Centered Card (UI5) -> Desktop Split 7/5 (UI6) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <!-- Left Column: Desktop Editorial & Trust Framing (UI6) -->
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
              Langkah Awal Menentukan Masa Depan dengan Bimbingan Terpercaya
            </h1>
            <p
              class="text-base font-light text-neutral-600 leading-relaxed max-w-2xl"
            >
              Bangun rekam jejak eksplorasi minat, persiapan karir, studi
              lanjut, dan simulasi wawancara yang terhubung langsung dengan
              layanan Guru BK sekolah.
            </p>
          </div>

          <!-- Unified 3-Cell Horizontal Metric Strip -->
          <div
            class="bg-white border border-neutral-900 rounded-md overflow-hidden shadow-brutal-sm"
          >
            <div class="grid grid-cols-3 divide-x divide-neutral-900">
              <div class="p-4 flex flex-col justify-between gap-2">
                <span
                  class="font-mono text-xs uppercase tracking-wider text-neutral-500"
                >
                  STATUS AKUN
                </span>
                <div class="flex items-center gap-1.5">
                  <Icon
                    name="lucide:lock"
                    class="w-4 h-4 text-sky-700 shrink-0"
                  />
                  <span
                    class="font-mono text-sm font-semibold text-neutral-900"
                  >
                    TERENKRIPSI
                  </span>
                </div>
              </div>

              <div class="p-4 flex flex-col justify-between gap-2">
                <span
                  class="font-mono text-xs uppercase tracking-wider text-neutral-500"
                >
                  KEMITRAAN
                </span>
                <div class="flex items-center gap-1.5">
                  <Icon
                    name="lucide:badge-check"
                    class="w-4 h-4 text-emerald-800 shrink-0"
                  />
                  <span
                    class="font-mono text-sm font-semibold text-neutral-900"
                  >
                    SEKOLAH MITRA
                  </span>
                </div>
              </div>

              <div class="p-4 flex flex-col justify-between gap-2">
                <span
                  class="font-mono text-xs uppercase tracking-wider text-neutral-500"
                >
                  SUPERVISI
                </span>
                <div class="flex items-center gap-1.5">
                  <Icon
                    name="lucide:user-check"
                    class="w-4 h-4 text-sky-700 shrink-0"
                  />
                  <span
                    class="font-mono text-sm font-semibold text-neutral-900"
                  >
                    GURU BK RESMI
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Three Editorial Pillars -->
          <div class="space-y-3 pt-1">
            <article
              v-for="item in pillarItems"
              :key="item.index"
              class="bg-white border border-neutral-900 rounded-md p-4 hover:bg-subtle transition-colors"
            >
              <div class="flex items-start gap-3">
                <span class="font-mono text-xs font-bold text-sky-700 pt-0.5">
                  {{ item.index }}
                </span>
                <div>
                  <h2
                    class="font-mono text-xs font-semibold text-neutral-900 uppercase tracking-wider"
                  >
                    {{ item.title }}
                  </h2>
                  <p
                    class="text-sm font-light text-neutral-600 mt-1 leading-relaxed"
                  >
                    {{ item.description }}
                  </p>
                </div>
              </div>
            </article>
          </div>

          <!-- Editorial Privacy Footnote -->
          <div
            class="flex items-center gap-2 pt-1 text-neutral-500 font-mono text-xs uppercase"
          >
            <Icon name="lucide:shield" class="w-4 h-4 shrink-0" />
            <span>DILINDUNGI KEBIJAKAN PRIVASI DATA PENDIDIKAN</span>
          </div>
        </section>

        <!-- Right Column / Main Registration Container (UI4 Mobile -> UI5 Tablet Card -> UI6 Desktop Card) -->
        <section
          class="lg:col-span-5 w-full md:max-w-xl md:mx-auto lg:max-w-none"
        >
          <div
            class="flex flex-col space-y-5 md:bg-white md:border md:border-neutral-900 md:rounded-md md:p-7 md:shadow-brutal-sm"
          >
            <!-- Card Header -->
            <header class="space-y-1 pb-4 border-b border-neutral-300">
              <div class="flex items-center justify-between gap-2">
                <span
                  class="font-mono text-xs uppercase tracking-wider text-neutral-500"
                >
                  INFORMASI DATA DASAR
                </span>
                <span class="font-mono text-xs uppercase text-neutral-500">
                  * WAJIB DIISI
                </span>
              </div>
              <h1
                class="text-2xl lg:text-xl font-semibold tracking-tight text-neutral-900 pt-1"
              >
                Buat Akun Siswa FuturePath
              </h1>
              <p class="text-sm font-light text-neutral-600 leading-relaxed">
                Lengkapi data dirimu untuk memulai konsultasi karir, studi
                lanjut, dan simulasi wawancara.
              </p>
            </header>

            <!-- Single-Role Student Registration Indicator (Enforces RBAC Rule: Public Register is Student Only) -->
            <div class="space-y-2">
              <div
                class="min-h-11 px-3.5 py-2.5 bg-neutral-900 text-white border border-neutral-900 rounded-md flex items-center justify-between gap-2"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <Icon
                    name="lucide:graduation-cap"
                    class="w-4 h-4 text-sky-300 shrink-0"
                  />
                  <span class="text-xs sm:text-sm font-medium truncate">
                    Pendaftaran Siswa SMA / SMK
                  </span>
                </div>
                <span
                  class="font-mono text-xs uppercase px-2 py-0.5 bg-white text-neutral-900 rounded-sm font-semibold shrink-0"
                >
                  SISWA
                </span>
              </div>

              <div
                class="flex items-start gap-2 px-3 py-2 bg-subtle border border-neutral-900 rounded-md text-xs text-neutral-700 leading-relaxed"
              >
                <Icon
                  name="lucide:info"
                  class="w-4 h-4 text-sky-700 shrink-0 mt-0.5"
                />
                <span>
                  Pendaftaran publik otomatis berstatus akun
                  <strong class="font-medium text-neutral-900">Siswa</strong>.
                  Akun Guru BK didaftarkan secara resmi oleh Kepala Guru
                  sekolah.
                </span>
              </div>
            </div>

            <!-- Registration Form -->
            <form class="space-y-4" @submit.prevent="handleRegister">
              <!-- Full Name -->
              <div class="space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <label
                    for="register-name"
                    class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
                  >
                    Nama Lengkap Siswa *
                  </label>
                  <span class="font-mono text-xs text-neutral-500 uppercase">
                    IDENTITAS PROFIL
                  </span>
                </div>
                <div class="relative flex items-center">
                  <input
                    id="register-name"
                    v-model="form.fullName"
                    type="text"
                    autocomplete="name"
                    placeholder="Contoh: Rian Saputra"
                    required
                    :disabled="loading"
                    class="w-full min-h-11 pl-3.5 pr-10 py-2.5 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1 transition-all disabled:bg-subtle disabled:opacity-60"
                  />
                  <Icon
                    name="lucide:user"
                    class="w-4 h-4 text-neutral-500 absolute right-3.5 pointer-events-none"
                  />
                </div>
              </div>

              <!-- Username & Email (Stacked on Mobile -> 2 Columns on Tablet/Desktop) -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="space-y-1.5">
                  <label
                    for="register-username"
                    class="block font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
                  >
                    Username *
                  </label>
                  <div class="relative flex items-center">
                    <input
                      id="register-username"
                      v-model="form.username"
                      type="text"
                      autocomplete="username"
                      placeholder="riansaputra"
                      required
                      :disabled="loading"
                      class="w-full min-h-11 pl-3.5 pr-10 py-2.5 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1 transition-all disabled:bg-subtle disabled:opacity-60"
                    />
                    <Icon
                      name="lucide:at-sign"
                      class="w-4 h-4 text-neutral-500 absolute right-3.5 pointer-events-none"
                    />
                  </div>
                </div>

                <div class="space-y-1.5">
                  <label
                    for="register-email"
                    class="block font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
                  >
                    Email Siswa *
                  </label>
                  <div class="relative flex items-center">
                    <input
                      id="register-email"
                      v-model="form.email"
                      type="email"
                      autocomplete="email"
                      placeholder="nama@email.com"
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
              </div>

              <!-- Password & Confirm Password (Stacked on Mobile -> 2 Columns on Tablet/Desktop) -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="space-y-1.5">
                  <label
                    for="register-password"
                    class="block font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
                  >
                    Kata Sandi *
                  </label>
                  <div class="relative flex items-center">
                    <input
                      id="register-password"
                      v-model="form.password"
                      :type="showPassword ? 'text' : 'password'"
                      autocomplete="new-password"
                      placeholder="Min. 6 karakter"
                      required
                      minlength="6"
                      :disabled="loading"
                      class="w-full min-h-11 pl-3.5 pr-11 py-2.5 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1 transition-all disabled:bg-subtle disabled:opacity-60"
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

                <div class="space-y-1.5">
                  <label
                    for="register-confirm"
                    class="block font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
                  >
                    Konfirmasi Sandi *
                  </label>
                  <div class="relative flex items-center">
                    <input
                      id="register-confirm"
                      v-model="form.confirmPassword"
                      :type="showPassword ? 'text' : 'password'"
                      autocomplete="new-password"
                      placeholder="Ulangi sandi"
                      required
                      minlength="6"
                      :disabled="loading"
                      :class="[
                        'w-full min-h-11 pl-3.5 pr-10 py-2.5 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 border rounded-md focus:outline-none focus:ring-2 focus:ring-offset-1 transition-all disabled:bg-subtle disabled:opacity-60',
                        passwordMismatch
                          ? 'border-rose-700 focus:ring-rose-600'
                          : 'border-neutral-900 focus:ring-sky-600',
                      ]"
                    />
                    <Icon
                      v-if="passwordMatched"
                      name="lucide:check-circle-2"
                      class="w-4 h-4 text-emerald-700 absolute right-3.5 pointer-events-none"
                    />
                    <Icon
                      v-else-if="passwordMismatch"
                      name="lucide:alert-circle"
                      class="w-4 h-4 text-rose-700 absolute right-3.5 pointer-events-none"
                    />
                    <Icon
                      v-else
                      name="lucide:shield-check"
                      class="w-4 h-4 text-neutral-400 absolute right-3.5 pointer-events-none"
                    />
                  </div>
                </div>
              </div>

              <!-- Password Mismatch Error -->
              <p
                v-if="passwordMismatch"
                class="text-xs text-rose-800 font-medium flex items-center gap-1.5"
              >
                <Icon name="lucide:alert-circle" class="w-3.5 h-3.5 shrink-0" />
                <span>Konfirmasi kata sandi tidak cocok.</span>
              </p>

              <!-- Password Strength Indicator -->
              <div v-if="form.password" class="space-y-1.5">
                <div
                  class="flex items-center justify-between font-mono text-xs"
                >
                  <span class="text-neutral-500 uppercase">
                    Kekuatan Sandi
                  </span>
                  <span
                    :class="['font-semibold uppercase', getStrengthTextClass()]"
                  >
                    {{ passwordStrength.label }}
                  </span>
                </div>
                <div class="flex gap-1.5">
                  <div
                    v-for="step in 4"
                    :key="step"
                    :class="[
                      'h-2 flex-1 rounded-sm border border-neutral-900 transition-colors',
                      getStrengthBarClass(step),
                    ]"
                  />
                </div>
              </div>

              <!-- Consent Checkbox -->
              <div class="pt-1">
                <label
                  class="flex items-start gap-2.5 cursor-pointer select-none"
                >
                  <input
                    v-model="agreedToBk"
                    type="checkbox"
                    class="mt-0.5 w-4 h-4 rounded-sm border border-neutral-900 text-sky-600 accent-neutral-900 focus:ring-sky-600 cursor-pointer shrink-0"
                  />
                  <span
                    class="text-xs sm:text-sm text-neutral-700 leading-relaxed"
                  >
                    Saya menyetujui bahwa sesi bimbingan didampingi oleh
                    <strong class="font-medium text-neutral-900">
                      Guru BK resmi sekolah
                    </strong>
                    demi keamanan dan privasi siswa.
                  </span>
                </label>
              </div>

              <!-- Success Alert -->
              <div
                v-if="successMsg"
                role="status"
                class="p-3.5 bg-emerald-50 border border-neutral-900 rounded-md shadow-brutal-sm flex items-start gap-2.5"
              >
                <Icon
                  name="lucide:check-circle-2"
                  class="w-4 h-4 text-emerald-800 shrink-0 mt-0.5"
                />
                <div class="space-y-0.5 text-xs sm:text-sm text-emerald-950">
                  <p
                    class="font-mono text-xs font-semibold uppercase text-emerald-900"
                  >
                    Registrasi Berhasil
                  </p>
                  <p class="leading-relaxed">{{ successMsg }}</p>
                </div>
              </div>

              <!-- Error Alert -->
              <div
                v-if="errorMsg"
                role="alert"
                class="p-3.5 bg-rose-50 border border-neutral-900 rounded-md shadow-brutal-sm flex items-start gap-2.5"
              >
                <Icon
                  name="lucide:alert-circle"
                  class="w-4 h-4 text-rose-800 shrink-0 mt-0.5"
                />
                <div class="space-y-0.5 text-xs sm:text-sm text-rose-950">
                  <p
                    class="font-mono text-xs font-semibold uppercase text-rose-900"
                  >
                    Gagal Mendaftar
                  </p>
                  <p class="leading-relaxed">{{ errorMsg }}</p>
                </div>
              </div>

              <!-- Primary Tactile CTA -->
              <button
                type="submit"
                :disabled="loading || !isFormValid"
                class="w-full min-h-11 px-4 py-3 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Icon
                  v-if="loading && registerType === 'email'"
                  name="lucide:loader-2"
                  class="w-4 h-4 animate-spin shrink-0"
                />
                <span>
                  {{
                    loading && registerType === "email"
                      ? "Mendaftarkan Akun..."
                      : "Daftar Akun"
                  }}
                </span>
                <Icon
                  v-if="!(loading && registerType === 'email')"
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
                Atau daftar dengan
              </span>
              <div class="flex-1 border-t border-neutral-300" />
            </div>

            <!-- Google OAuth Registration Button -->
            <button
              type="button"
              :disabled="loading"
              class="w-full min-h-11 px-4 py-2.5 bg-white md:bg-subtle hover:bg-subtle md:hover:bg-canvas text-neutral-900 text-xs sm:text-sm font-medium border border-neutral-900 rounded-md active:translate-x-0.5 active:translate-y-0.5 transition-all inline-flex items-center justify-center gap-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
              @click="registerWithGoogle"
            >
              <Icon
                v-if="loading && registerType === 'google'"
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
                  loading && registerType === "google"
                    ? "Memproses..."
                    : "Daftar Cepat via Akun Belajar.id / Google"
                }}
              </span>
            </button>

            <!-- Footer Link to Login -->
            <div
              class="pt-3 border-t border-neutral-300 text-center text-xs sm:text-sm text-neutral-600"
            >
              <span>Sudah memiliki akun terdaftar?</span>
              <NuxtLink
                to="/login"
                class="inline-flex items-center gap-1 ml-1 font-semibold text-sky-700 hover:underline underline-offset-2"
              >
                <span>Masuk ke Portal</span>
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
