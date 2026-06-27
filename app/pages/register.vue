<template>
  <div class="min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden">
    <!-- Background blobs -->
    <div class="absolute inset-0 -z-10 pointer-events-none">
      <div class="absolute top-10 left-1/4 w-72 h-72 bg-sky-200/20 dark:bg-sky-900/15 rounded-full blur-3xl animate-float" />
      <div class="absolute bottom-16 right-10 w-96 h-96 bg-blue-300/15 dark:bg-blue-800/10 rounded-full blur-3xl" />
      <div class="absolute top-1/2 -left-20 w-64 h-64 bg-sky-400/10 dark:bg-sky-700/10 rounded-full blur-3xl animate-pulse-slow" />
    </div>

    <div class="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
      <!-- Left: Branding -->
      <div class="hidden lg:block animate-fade-in">
        <div class="mb-8">
          <div class="flex items-center gap-2.5 mb-8">
            <div class="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
              <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <span class="text-2xl font-bold text-slate-900 dark:text-white">Future<UiGradientText>Path</UiGradientText></span>
          </div>

          <h2 class="text-4xl font-bold text-slate-900 dark:text-white leading-tight mb-4">
            Buat Akun
            <br />
            <UiGradientText>Raih Masa Depan</UiGradientText>
          </h2>
          <p class="text-slate-500 dark:text-slate-400 text-lg leading-relaxed">
            Daftar sekarang dan dapatkan akses ke panduan karir cerdas yang dirancang khusus untuk siswa SMA & SMK.
          </p>
        </div>

        <div class="space-y-4 mt-8">
          <div v-for="(item, i) in highlights" :key="i" class="flex items-start gap-3 group">
            <div class="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform duration-300">
              <svg class="w-4 h-4 text-sky-600 dark:text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" :d="item.icon" />
              </svg>
            </div>
            <div>
              <h4 class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ item.title }}</h4>
              <p class="text-xs text-slate-400 dark:text-slate-500">{{ item.desc }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Register Card -->
      <div class="flex justify-center lg:justify-end animate-slide-up">
        <UiGlassCard class="p-8 sm:p-10 w-full max-w-md">
          <!-- Mobile logo -->
          <div class="lg:hidden flex items-center gap-2.5 justify-center mb-8">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
              <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <span class="text-xl font-bold text-slate-900 dark:text-white">Future<UiGradientText>Path</UiGradientText></span>
          </div>

          <div class="text-center mb-8">
            <h3 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">Buat Akun Baru 🚀</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400">Daftar dengan email untuk memulai perjalanan karirmu</p>
          </div>

          <!-- Registration Form -->
          <form @submit.prevent="handleRegister" class="space-y-4">
            <!-- Username -->
            <div>
              <label for="register-username" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Username
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                  <svg class="w-[18px] h-[18px] text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 12a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zm0 0c0 1.657 1.007 3 2.25 3S21 13.657 21 12a9 9 0 10-2.636 6.364M16.5 12V8.25" />
                  </svg>
                </div>
                <input
                  id="register-username"
                  v-model="form.username"
                  type="text"
                  placeholder="Pilih username unikmu"
                  required
                  :disabled="loading"
                  class="w-full pl-11 pr-4 py-3 rounded-xl bg-white border-2 border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100 transition-all duration-200 dark:bg-dark-card dark:border-dark-border dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-sky-500 dark:focus:ring-sky-900/40 disabled:opacity-50"
                />
              </div>
            </div>

            <!-- Full Name -->
            <div>
              <label for="register-name" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Nama Lengkap
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                  <svg class="w-[18px] h-[18px] text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                </div>
                <input
                  id="register-name"
                  v-model="form.fullName"
                  type="text"
                  placeholder="Masukkan nama lengkap"
                  required
                  :disabled="loading"
                  class="w-full pl-11 pr-4 py-3 rounded-xl bg-white border-2 border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100 transition-all duration-200 dark:bg-dark-card dark:border-dark-border dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-sky-500 dark:focus:ring-sky-900/40 disabled:opacity-50"
                />
              </div>
            </div>

            <!-- Email -->
            <div>
              <label for="register-email" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Email
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                  <svg class="w-[18px] h-[18px] text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                </div>
                <input
                  id="register-email"
                  v-model="form.email"
                  type="email"
                  placeholder="nama@email.com"
                  required
                  :disabled="loading"
                  class="w-full pl-11 pr-4 py-3 rounded-xl bg-white border-2 border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100 transition-all duration-200 dark:bg-dark-card dark:border-dark-border dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-sky-500 dark:focus:ring-sky-900/40 disabled:opacity-50"
                />
              </div>
            </div>

            <!-- Password -->
            <div>
              <label for="register-password" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                  <svg class="w-[18px] h-[18px] text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                </div>
                <input
                  id="register-password"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="Minimal 6 karakter"
                  required
                  minlength="6"
                  :disabled="loading"
                  class="w-full pl-11 pr-11 py-3 rounded-xl bg-white border-2 border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100 transition-all duration-200 dark:bg-dark-card dark:border-dark-border dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-sky-500 dark:focus:ring-sky-900/40 disabled:opacity-50"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  <svg v-if="!showPassword" class="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <svg v-else class="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Confirm Password -->
            <div>
              <label for="register-confirm" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Konfirmasi Password
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                  <svg class="w-[18px] h-[18px] text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                </div>
                <input
                  id="register-confirm"
                  v-model="form.confirmPassword"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="Ulangi password"
                  required
                  minlength="6"
                  :disabled="loading"
                  class="w-full pl-11 pr-4 py-3 rounded-xl bg-white border-2 border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100 transition-all duration-200 dark:bg-dark-card dark:border-dark-border dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-sky-500 dark:focus:ring-sky-900/40 disabled:opacity-50"
                  :class="{ '!border-red-400 dark:!border-red-500': form.confirmPassword && form.password !== form.confirmPassword }"
                />
              </div>
              <Transition enter-active-class="transition duration-200 ease-out" enter-from-class="opacity-0 -translate-y-1" enter-to-class="opacity-100 translate-y-0">
                <p v-if="form.confirmPassword && form.password !== form.confirmPassword" class="mt-1.5 text-xs text-red-500 flex items-center gap-1">
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                  Password tidak cocok
                </p>
              </Transition>
            </div>

            <!-- Password Strength Indicator -->
            <div v-if="form.password" class="space-y-2">
              <div class="flex gap-1">
                <div
                  v-for="i in 4"
                  :key="i"
                  class="h-1.5 flex-1 rounded-full transition-all duration-300"
                  :class="i <= passwordStrength.score
                    ? passwordStrength.score <= 1 ? 'bg-red-400' : passwordStrength.score <= 2 ? 'bg-amber-400' : passwordStrength.score <= 3 ? 'bg-sky-400' : 'bg-emerald-400'
                    : 'bg-slate-200 dark:bg-dark-border'"
                />
              </div>
              <p class="text-xs" :class="passwordStrength.score <= 1 ? 'text-red-500' : passwordStrength.score <= 2 ? 'text-amber-500' : passwordStrength.score <= 3 ? 'text-sky-500' : 'text-emerald-500'">
                {{ passwordStrength.label }}
              </p>
            </div>

            <!-- Submit Button -->
            <button
              type="submit"
              :disabled="loading || !isFormValid"
              class="w-full flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-semibold shadow-lg shadow-sky-500/25 hover:shadow-xl hover:shadow-sky-500/30 active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg mt-2"
            >
              <svg v-if="loading" class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
              </svg>
              {{ loading ? 'Mendaftarkan...' : 'Daftar Sekarang' }}
            </button>
          </form>

          <!-- Divider -->
          <div class="flex items-center gap-3 my-6">
            <div class="flex-1 h-px bg-slate-200 dark:bg-dark-border" />
            <span class="text-xs text-slate-400 dark:text-slate-500 font-medium">atau</span>
            <div class="flex-1 h-px bg-slate-200 dark:bg-dark-border" />
          </div>

          <!-- Google Sign-up Button -->
          <button
            @click="registerWithGoogle"
            :disabled="loading"
            class="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-white dark:bg-dark-card border-2 border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-50 dark:hover:bg-dark-hover hover:border-slate-300 dark:hover:border-slate-500 hover:shadow-lg active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Daftar dengan Google
          </button>

          <!-- Success Toast -->
          <Transition
            enter-active-class="transition duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-2 scale-95"
            enter-to-class="opacity-100 translate-y-0 scale-100"
            leave-active-class="transition duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0 scale-100"
            leave-to-class="opacity-0 translate-y-2 scale-95"
          >
            <div v-if="successMsg" class="mt-5 flex items-start gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40">
              <div class="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center flex-shrink-0">
                <svg class="w-4 h-4 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p class="text-sm font-semibold text-emerald-800 dark:text-emerald-300">Registrasi Berhasil! 🎉</p>
                <p class="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">{{ successMsg }}</p>
              </div>
            </div>
          </Transition>

          <!-- Error Toast -->
          <Transition
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 translate-y-1"
            enter-to-class="opacity-100 translate-y-0"
          >
            <div v-if="errorMsg" class="mt-4 flex items-start gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/40">
              <div class="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/50 flex items-center justify-center flex-shrink-0">
                <svg class="w-4 h-4 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
              </div>
              <div>
                <p class="text-sm font-semibold text-red-800 dark:text-red-300">Gagal Mendaftar</p>
                <p class="text-xs text-red-600 dark:text-red-400 mt-0.5">{{ errorMsg }}</p>
              </div>
            </div>
          </Transition>

          <!-- Login Link -->
          <div class="mt-6 pt-6 border-t border-slate-100 dark:border-dark-border text-center">
            <p class="text-sm text-slate-500 dark:text-slate-400">
              Sudah punya akun?
              <NuxtLink to="/login" class="text-sky-600 dark:text-sky-400 font-semibold hover:underline underline-offset-2 transition-colors">
                Masuk di sini
              </NuxtLink>
            </p>
          </div>
        </UiGlassCard>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default',
  middleware: ['auth'],
})

useSeoMeta({
  title: 'Daftar FuturePath - Mulai Siapin Masa Depan Karirmu Sekarang',
  description: 'Bikin akun gratis di FuturePath. Cari tahu jurusan kuliah yang pas atau persiapkan diri buat interview kerja khusus buat anak SMA dan SMK.',
})

const supabase = useSupabaseClient()
const loading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const showPassword = ref(false)

const form = reactive({
  username: '',
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
})

const highlights = [
  {
    title: 'Konsultasi Karir AI',
    desc: 'Dapatkan panduan karir personal dari AI yang memahami dunia kerja Indonesia.',
    icon: 'M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z',
  },
  {
    title: 'Simulasi Wawancara',
    desc: 'Latih kemampuan wawancara dengan pertanyaan realistis dan feedback AI.',
    icon: 'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z',
  },
  {
    title: 'Riwayat Tersimpan',
    desc: 'Semua konsultasi dan hasil wawancara tersimpan aman di akunmu.',
    icon: 'M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z',
  },
]

const passwordStrength = computed(() => {
  const p = form.password
  if (!p) return { score: 0, label: '' }
  let score = 0
  if (p.length >= 6) score++
  if (p.length >= 8 && /[A-Z]/.test(p)) score++
  if (/[0-9]/.test(p)) score++
  if (/[^A-Za-z0-9]/.test(p)) score++

  const labels = ['', 'Lemah', 'Cukup', 'Baik', 'Kuat']
  return { score, label: labels[score] || '' }
})

const isFormValid = computed(() => {
  return (
    form.username.trim().length > 0 &&
    form.fullName.trim().length > 0 &&
    form.email.trim().length > 0 &&
    form.password.length >= 6 &&
    form.password === form.confirmPassword
  )
})

async function handleRegister() {
  if (!isFormValid.value) return

  loading.value = true
  errorMsg.value = '' 
  successMsg.value = ''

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
    })

    if (error) {
      // Translate common Supabase error messages
      if (error.message.includes('already registered')) {
        errorMsg.value = 'Email ini sudah terdaftar. Silakan gunakan email lain atau masuk ke akunmu.'
      } else if (error.message.includes('invalid')) {
        errorMsg.value = 'Format email tidak valid. Periksa kembali email yang kamu masukkan.'
      } else if (error.message.includes('password')) {
        errorMsg.value = 'Password terlalu lemah. Gunakan minimal 6 karakter dengan kombinasi huruf dan angka.'
      } else {
        errorMsg.value = error.message
      }
    } else if (data?.session) {
      // Email confirmation is DISABLED — user is logged in immediately
      navigateTo('/dashboard')
    } else if (data?.user && !data?.session) {
      // Email confirmation is ENABLED — user must verify email first
      successMsg.value = 'Registrasi berhasil! Cek inbox email-mu untuk memverifikasi akun. Jika tidak ditemukan, cek folder Spam.'
      // Reset form
      form.username = ''
      form.fullName = ''
      form.email = ''
      form.password = ''
      form.confirmPassword = ''
    } else {
      successMsg.value = 'Cek inbox email-mu untuk memverifikasi akun. Jika tidak ditemukan, cek folder Spam.'
      form.username = ''
      form.fullName = ''
      form.email = ''
      form.password = ''
      form.confirmPassword = ''
    }
  } catch {
    errorMsg.value = 'Terjadi kesalahan. Silakan coba lagi nanti.'
  } finally {
    loading.value = false
  }
}

async function registerWithGoogle() {
  loading.value = true
  errorMsg.value = ''
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/confirm`,
      },
    })
    if (error) {
      errorMsg.value = 'Gagal mendaftar dengan Google. Silakan coba lagi.'
      loading.value = false
    }
  } catch {
    errorMsg.value = 'Terjadi kesalahan. Silakan coba lagi.'
    loading.value = false
  }
}
</script>
