<template>
  <Transition enter-active-class="transition-opacity duration-300" enter-from-class="opacity-0" enter-to-class="opacity-100" leave-active-class="transition-opacity duration-300" leave-from-class="opacity-100" leave-to-class="opacity-0">
    <div v-if="isOpen" class="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden" @click="$emit('close')" />
  </Transition>

  <aside :class="['fixed top-0 left-0 z-50 h-full w-64 bg-white dark:bg-dark-bg border-r border-slate-200 dark:border-dark-border flex flex-col transition-transform duration-300 ease-out lg:translate-x-0', isOpen ? 'translate-x-0' : '-translate-x-full']">
    <NuxtLink class="w-fit" to="/dashboard">
      <div class="flex items-center gap-2.5 h-16 px-5 border-b border-slate-100 dark:border-dark-border">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
          <Icon name="lucide:trending-up" class="w-5 h-5 text-white" />
        </div>
        <span class="text-lg font-bold text-slate-900 dark:text-white">Future<UiGradientText>Path</UiGradientText></span>
        <button class="ml-auto lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-hover transition-colors" @click="$emit('close')" aria-label="Tutup menu">
          <Icon name="lucide:x" class="w-5 h-5 text-slate-500 dark:text-slate-400" />
        </button>
      </div>
    </NuxtLink>

    <nav class="flex-1 p-4 space-y-1">
      <NuxtLink v-for="item in navItems" :key="item.to" :to="item.to" :class="['flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200', isActive(item.to) ? 'bg-sky-50 text-sky-700 shadow-sm dark:bg-sky-950/30 dark:text-sky-400' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-dark-hover dark:hover:text-slate-100']" @click="$emit('close')">
        <div :class="['w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200', isActive(item.to) ? 'bg-sky-100 dark:bg-sky-900/40' : 'bg-slate-100 dark:bg-dark-card']">
          <Icon :name="item.icon" :class="['w-[18px] h-[18px]', isActive(item.to) ? 'text-sky-600 dark:text-sky-400' : 'text-slate-500 dark:text-slate-400']" />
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
            <Icon name="lucide:log-out" class="w-5 h-5" />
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
          <Icon name="lucide:chevron-up" class="w-5 h-5 transition-transform duration-200" :class="profileMenuOpen ? 'rotate-180' : ''" />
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
const { fetchProfile } = useProfile()
const { userName } = useGetUsername()

onMounted(() => {
  fetchProfile()
})

const userInitial = computed(() => userName.value.charAt(0).toUpperCase())
const userAvatar = computed(() => user.value?.user_metadata?.avatar_url || '')
const profileMenuOpen = ref(false)

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: 'lucide:layout-dashboard' },
  { to: '/career/consultant', label: 'Konsultasi Karir', icon: 'lucide:sparkles' },
  { to: '/career/interview', label: 'Simulasi Wawancara', icon: 'lucide:mic' },
  { to: '/education/consultant', label: 'Konsultasi Pendidikan', icon: 'lucide:graduation-cap' },
  { to: '/education/interview', label: 'Wawancara Beasiswa', icon: 'lucide:award' },
]

function isActive(path: string): boolean {
  if (path === '/dashboard') return route.path === '/dashboard'
  
  // Highlight active link accurately for sub-paths
  if (route.path.startsWith(path)) {
    return true
  }
  
  return false
}

async function handleLogout() {
  await supabase.auth.signOut()
  navigateTo('/')
}
</script>
