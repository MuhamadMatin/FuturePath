<template>
  <div class="min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden dark:bg-[#191919]">
    <!-- Background blobs - pointer-events-none prevents click blocking -->
    <div class="absolute inset-0 -z-10 pointer-events-none">
      <div class="absolute top-20 right-20 w-80 h-80 bg-sky-200/20 dark:bg-sky-900/15 rounded-full blur-3xl" />
      <div class="absolute bottom-20 left-20 w-96 h-96 bg-sky-300/15 dark:bg-sky-800/10 rounded-full blur-3xl" />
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
            Mulai Perjalanan
            <br />
            <UiGradientText>Karirmu Sekarang</UiGradientText>
          </h2>
          <p class="text-slate-500 dark:text-slate-400 text-lg leading-relaxed">
            Satu langkah sederhana untuk mengakses panduan karir cerdas yang dirancang khusus untukmu.
          </p>
        </div>

        <div class="space-y-4 mt-8">
          <div v-for="(item, i) in highlights" :key="i" class="flex items-start gap-3">
            <div class="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg class="w-4 h-4 text-sky-600 dark:text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <div>
              <h4 class="text-sm font-semibold text-slate-800 dark:text-slate-200">{{ item.title }}</h4>
              <p class="text-xs text-slate-400 dark:text-slate-500">{{ item.desc }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Login Card -->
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
            <h3 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">Selamat Datang 👋</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400">Masuk untuk melanjutkan ke FuturePath</p>
          </div>

          <!-- Email Login Form -->
          <form @submit.prevent="handleLogin" class="space-y-4">
            <!-- Email -->
            <div>
              <label for="login-email" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Email
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                  <svg class="w-[18px] h-[18px] text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                </div>
                <input
                  id="login-email"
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
              <div class="flex items-center justify-between mb-1.5">
                <label for="login-password" class="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <a href="#" class="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline">Lupa password?</a>
              </div>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                  <svg class="w-[18px] h-[18px] text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                </div>
                <input
                  id="login-password"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="Masukkan password"
                  required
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

            <!-- Submit Button -->
            <button
              type="submit"
              :disabled="loading || !isFormValid"
              class="w-full flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-semibold shadow-lg shadow-sky-500/25 hover:shadow-xl hover:shadow-sky-500/30 active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg mt-2"
            >
              <svg v-if="loading && loginType === 'email'" class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
              </svg>
              {{ loading && loginType === 'email' ? 'Masuk...' : 'Masuk Sekarang' }}
            </button>
          </form>

          <!-- Divider -->
          <div class="flex items-center gap-3 my-6">
            <div class="flex-1 h-px bg-slate-200 dark:bg-dark-border" />
            <span class="text-xs text-slate-400 dark:text-slate-500 font-medium">Atau masuk dengan</span>
            <div class="flex-1 h-px bg-slate-200 dark:bg-dark-border" />
          </div>

          <!-- Google Sign-in Button -->
          <button
            @click="loginWithGoogle"
            :disabled="loading"
            class="relative z-20 w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl bg-white dark:bg-dark-card border-2 border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-50 dark:hover:bg-dark-hover hover:border-slate-300 dark:hover:border-slate-500 hover:shadow-lg active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <svg v-if="loginType !== 'google'" class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            <svg v-else class="w-5 h-5 animate-spin text-sky-600" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            {{ loading && loginType === 'google' ? 'Memproses...' : 'Masuk dengan Google' }}
          </button>

          <Transition enter-active-class="transition duration-200 ease-out" enter-from-class="opacity-0 translate-y-1" enter-to-class="opacity-100 translate-y-0">
            <p v-if="errorMsg" class="mt-4 text-sm text-red-500 text-center bg-red-50 dark:bg-red-950/30 rounded-lg py-2 px-3">
              {{ errorMsg }}
            </p>
          </Transition>

          <div class="mt-8 pt-6 border-t border-slate-100 dark:border-dark-border text-center space-y-3">
            <p class="text-sm text-slate-500 dark:text-slate-400">
              Belum punya akun?
              <NuxtLink to="/register" class="text-sky-600 dark:text-sky-400 font-semibold hover:underline underline-offset-2 transition-colors">
                Daftar di sini
              </NuxtLink>
            </p>
            <p class="text-xs text-slate-400 dark:text-slate-500">
              Dengan masuk, kamu menyetujui
              <span class="text-sky-600 dark:text-sky-400 hover:underline cursor-pointer">Ketentuan Layanan</span>
              kami.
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
  title: 'Masuk Akun - Lanjut Cari Karir Impianmu di FuturePath',
  description: 'Login ke akun FuturePath buat ngelanjutin tes minat bakat, cek hasil simulasi interview, atau mulai konsultasi karir lagi.',
})

const supabase = useSupabaseClient()
const loading = ref(false)
const errorMsg = ref('')
const loginType = ref<'email' | 'google' | ''>('')
const showPassword = ref(false)

const form = reactive({
  email: '',
  password: '',
})

const highlights = [
  { title: 'Konsultasi Karir Cerdas', desc: 'Dapatkan panduan berharga dari AI karir yang memahami dunia kerja.' },
  { title: 'Data aman & terenkripsi', desc: 'Didukung oleh infrastruktur Supabase.' },
  { title: '100% gratis untuk siswa', desc: 'Semua fitur tersedia tanpa biaya.' },
]

const isFormValid = computed(() => {
  return form.email.trim().length > 0 && form.password.length >= 6
})

async function handleLogin() {
  if (!isFormValid.value) return
  loading.value = true
  errorMsg.value = ''
  loginType.value = 'email'

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    })

    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        errorMsg.value = 'Email atau password yang Anda masukkan salah.'
      } else if (error.message.includes('Email not confirmed') || error.message.includes('email_not_confirmed')) {
        errorMsg.value = 'Email belum diverifikasi. Silakan cek inbox atau folder Spam untuk link konfirmasi, atau hubungi admin.'
      } else if (error.message.includes('Invalid email')) {
        errorMsg.value = 'Format email tidak valid.'
      } else {
        errorMsg.value = error.message
      }
      loading.value = false
      loginType.value = ''
    } else {
      navigateTo('/dashboard')
    }
  } catch {
    errorMsg.value = 'Terjadi kesalahan. Silakan coba lagi.'
    loading.value = false
    loginType.value = ''
  }
}

async function loginWithGoogle() {
  loading.value = true
  errorMsg.value = ''
  loginType.value = 'google'
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/confirm`,
      },
    })
    if (error) {
      errorMsg.value = 'Gagal masuk. Silakan coba lagi.'
      loading.value = false
      loginType.value = ''
    }
  } catch {
    errorMsg.value = 'Terjadi kesalahan. Silakan coba lagi.'
    loading.value = false
    loginType.value = ''
  }
}
</script>
