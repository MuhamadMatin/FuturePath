<template>
  <Transition enter-active-class="transition-opacity duration-300" enter-from-class="opacity-0" enter-to-class="opacity-100" leave-active-class="transition-opacity duration-300" leave-from-class="opacity-100" leave-to-class="opacity-0">
    <div v-if="isOpen" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden" @click="$emit('close')" />
  </Transition>

  <aside :class="['fixed top-0 left-0 z-50 h-full w-64 bg-white dark:bg-dark-bg border-r border-slate-200 dark:border-dark-border flex flex-col transition-transform duration-300 ease-out lg:translate-x-0', isOpen ? 'translate-x-0' : '-translate-x-full']">
    <NuxtLink class="w-fit" to="/dashboard">
      <div class="flex items-center gap-2.5 h-16 px-5 border-b border-slate-100 dark:border-dark-border">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
          <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
        </div>
        <span class="text-lg font-bold text-slate-900 dark:text-white">Future<UiGradientText>Path</UiGradientText></span>
        <button class="ml-auto lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-hover transition-colors" @click="$emit('close')" aria-label="Tutup menu">
          <svg class="w-5 h-5 text-slate-500 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
    </NuxtLink>

    <nav class="flex-1 p-4 space-y-1">
      <NuxtLink v-for="item in navItems" :key="item.to" :to="item.to" :class="['flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200', isActive(item.to) ? 'bg-sky-50 text-sky-700 shadow-sm dark:bg-sky-950/30 dark:text-sky-400' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-dark-hover dark:hover:text-slate-100']" @click="$emit('close')">
        <div :class="['w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200', isActive(item.to) ? 'bg-sky-100 dark:bg-sky-900/40' : 'bg-slate-100 dark:bg-dark-card']">
          <component :is="item.icon" :class="['w-4.5 h-4.5', isActive(item.to) ? 'text-sky-600 dark:text-sky-400' : 'text-slate-500 dark:text-slate-400']" />
        </div>
        {{ item.label }}
      </NuxtLink>
    </nav>
    <div class="p-4 border-t border-slate-100 dark:border-dark-border relative">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 translate-y-2"
      >
        <div v-if="profileMenuOpen" class="absolute bottom-[calc(100%+8px)] left-4 right-4 bg-white dark:bg-dark-card gap-2 flex border border-slate-200 dark:border-dark-border rounded-xl shadow-lg p-2 z-50 overflow-hidden">
          <button class="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors" @click="handleLogout">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Keluar
          </button>
          <UiThemeToggle />
        </div>
      </Transition>

      <div class="flex items-center gap-1">
        <NuxtLink to="/dashboard/profile" class="flex items-center gap-3 p-2 -ml-2 rounded-xl hover:bg-slate-50 dark:hover:bg-dark-hover transition-colors group flex-1 min-w-0" @click="$emit('close')">
          <div class="w-10 h-10 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white font-semibold text-sm shadow-md overflow-hidden shrink-0">
            <img v-if="userAvatar" :src="userAvatar" :alt="userName" class="w-full h-full object-cover" />
            <span v-else>{{ userInitial }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold text-slate-900 dark:text-white truncate">{{ userName }}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400 truncate">Siswa</p>
          </div>
        </NuxtLink>
        
        <button class="p-2 -mr-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-hover rounded-xl transition-all shrink-0" @click="profileMenuOpen = !profileMenuOpen" aria-label="Toggle menu profil">
          <svg class="w-5 h-5 transition-transform duration-200" :class="profileMenuOpen ? 'rotate-180' : ''" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 15l7-7 7 7" />
          </svg>
        </button>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
defineProps<{ isOpen: boolean }>()
defineEmits<{ close: [] }>()

const route = useRoute()
const supabase = useSupabaseClient()
const user = useSupabaseUser()

const userName = computed(() => user.value?.user_metadata?.full_name || user.value?.email?.split('@')[0] || 'Pengguna')
const userInitial = computed(() => userName.value.charAt(0).toUpperCase())
const userAvatar = computed(() => user.value?.user_metadata?.avatar_url || '')
const profileMenuOpen = ref(false)

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: defineComponent({ template: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 12a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z" /></svg>` }) },
  { to: '/dashboard/consultation', label: 'Konsultasi Karir', icon: defineComponent({ template: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" /></svg>` }) },
  { to: '/dashboard/interview', label: 'Simulasi Wawancara', icon: defineComponent({ template: `<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>` }) },
]

function isActive(path: string): boolean {
  if (path === '/dashboard') return route.path === '/dashboard'
  return route.path.startsWith(path)
}

async function handleLogout() {
  await supabase.auth.signOut()
  navigateTo('/')
}
</script>
