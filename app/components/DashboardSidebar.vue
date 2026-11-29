<script setup lang="ts">
interface NavItem {
  to: string;
  label: string;
  shortLabel: string;
  icon: string;
}

interface NavGroup {
  index: string;
  title: string;
  items: NavItem[];
}

const props = defineProps<{
  isOpen: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const route = useRoute();
const supabase = useSupabaseClient();
const user = useSupabaseUser();
const { userName } = useGetUsername();
const { educations, fetchProfile } = useProfile();
const { clearUserRole, isSuperAdmin, role, fetchUserRole } = useUserRole();

const profileMenuOpen = ref(false);
const profileMenuRef = ref<HTMLElement | null>(null);

const userInitial = computed(() =>
  (userName.value || "S").charAt(0).toUpperCase(),
);
const userAvatar = computed(() => {
  const metadata = user.value?.user_metadata as
    | Record<string, unknown>
    | undefined;
  return typeof metadata?.avatar_url === "string" ? metadata.avatar_url : "";
});

const studentSubtitle = computed(() => {
  const latestEdu = educations.value[0];
  if (latestEdu?.major) {
    return latestEdu.major;
  }
  return "SISWA AKTIF";
});

const navGroups: NavGroup[] = [
  {
    index: "01 / UTAMA",
    title: "Utama",
    items: [
      {
        to: "/dashboard",
        label: "Dashboard Siswa",
        shortLabel: "Beranda",
        icon: "lucide:layout-dashboard",
      },
      {
        to: "/curhat",
        label: "Ruang Curhat",
        shortLabel: "Curhat",
        icon: "lucide:heart-handshake",
      },
      {
        to: "/career/consultant",
        label: "Konsultasi Karir",
        shortLabel: "Karir",
        icon: "lucide:briefcase",
      },
      {
        to: "/education/consultant",
        label: "Konsultasi Pendidikan",
        shortLabel: "Studi",
        icon: "lucide:graduation-cap",
      },
    ],
  },
  {
    index: "02 / LATIHAN",
    title: "Latihan",
    items: [
      {
        to: "/career/interview",
        label: "Wawancara Kerja",
        shortLabel: "Kerja",
        icon: "lucide:mic",
      },
      {
        to: "/education/interview",
        label: "Wawancara Beasiswa",
        shortLabel: "Beasiswa",
        icon: "lucide:award",
      },
    ],
  },
  {
    index: "03 / ARSIP",
    title: "Arsip",
    items: [
      {
        to: "/career/consultant/history",
        label: "Riwayat Konsultasi",
        shortLabel: "Riwayat",
        icon: "lucide:history",
      },
      {
        to: "/career/interview/history",
        label: "Riwayat Wawancara",
        shortLabel: "Skor",
        icon: "lucide:file-text",
      },
    ],
  },
];

const mobileBottomItems: NavItem[] = [
  {
    to: "/dashboard",
    label: "Beranda",
    shortLabel: "Beranda",
    icon: "lucide:home",
  },
  {
    to: "/curhat",
    label: "Curhat",
    shortLabel: "Curhat",
    icon: "lucide:heart-handshake",
  },
  {
    to: "/career/consultant",
    label: "Karir",
    shortLabel: "Karir",
    icon: "lucide:briefcase",
  },
  {
    to: "/career/interview",
    label: "Latihan",
    shortLabel: "Latihan",
    icon: "lucide:mic",
  },
];

function isActive(path: string): boolean {
  if (path === "/dashboard") {
    return route.path === "/dashboard";
  }
  if (path === "/curhat") {
    return route.path === "/curhat";
  }
  if (path.endsWith("/history")) {
    return route.path.startsWith(path);
  }
  if (route.path === path) {
    return true;
  }
  if (
    path === "/career/consultant" ||
    path === "/education/consultant" ||
    path === "/career/interview" ||
    path === "/education/interview"
  ) {
    return route.path === path;
  }
  return route.path.startsWith(path);
}

function isBottomTabActive(path: string): boolean {
  if (path === "/dashboard") return route.path === "/dashboard";
  if (path === "/career/consultant")
    return route.path.startsWith("/career/consultant");
  if (path === "/education/consultant")
    return route.path.startsWith("/education/consultant");
  if (path === "/career/interview") {
    return (
      route.path.startsWith("/career/interview") ||
      route.path.startsWith("/education/interview")
    );
  }
  return route.path.startsWith(path);
}

async function handleLogout() {
  profileMenuOpen.value = false;
  emit("close");
  clearUserRole();
  await supabase.auth.signOut();
  await navigateTo("/login");
}

function handleProfileMenuNavigate() {
  profileMenuOpen.value = false;
  emit("close");
}

function handleDocumentClick(event: MouseEvent) {
  if (!profileMenuOpen.value || !profileMenuRef.value) return;
  const target = event.target as Node | null;
  if (target && !profileMenuRef.value.contains(target)) {
    profileMenuOpen.value = false;
  }
}

function handleDocumentKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && profileMenuOpen.value) {
    profileMenuOpen.value = false;
  }
}

watch(
  () => route.fullPath,
  () => {
    profileMenuOpen.value = false;
  },
);

onMounted(() => {
  if (educations.value.length === 0) {
    fetchProfile();
  }
  if (!role.value) {
    void fetchUserRole();
  }
  document.addEventListener("click", handleDocumentClick);
  document.addEventListener("keydown", handleDocumentKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleDocumentClick);
  document.removeEventListener("keydown", handleDocumentKeydown);
});
</script>

<template>
  <!-- Backdrop Drawer (Mobile & Tablet Flyout) -->
  <Transition
    enter-active-class="transition-opacity duration-150"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-150"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="props.isOpen"
      class="fixed inset-0 bg-neutral-900/40 z-40 lg:hidden"
      @click="emit('close')"
    />
  </Transition>

  <!-- Responsive Sidebar: Mobile Drawer -> Tablet Icon Rail (80px / Flyout 256px) -> Desktop Fixed Sidebar (240px) -->
  <aside
    :class="[
      'fixed top-0 left-0 z-50 h-screen bg-subtle border-r border-neutral-900 flex flex-col justify-between transition-transform duration-150 ease-out select-none',
      props.isOpen
        ? 'w-64 translate-x-0 shadow-brutal lg:shadow-none lg:w-60'
        : '-translate-x-full md:translate-x-0 w-64 md:w-20 lg:w-60',
    ]"
  >
    <div class="flex flex-col flex-1 min-h-0">
      <!-- Brand Header -->
      <div
        class="h-14 px-3 lg:px-4 border-b border-neutral-900 bg-white flex items-center justify-between gap-2 shrink-0"
      >
        <NuxtLink
          to="/dashboard"
          :class="[
            'flex items-center gap-2.5 min-h-11',
            !props.isOpen ? 'md:mx-auto lg:mx-0' : '',
          ]"
          @click="emit('close')"
        >
          <div
            class="w-9 h-9 bg-sky-600 text-white border border-neutral-900 rounded-sm shadow-brutal-sm flex items-center justify-center shrink-0"
          >
            <span class="font-mono text-xs font-bold tracking-tight">FP</span>
          </div>
          <div
            :class="[
              'flex-col',
              props.isOpen ? 'flex' : 'flex md:hidden lg:flex',
            ]"
          >
            <span
              class="font-sans text-sm font-semibold tracking-tight uppercase text-neutral-900 leading-none"
            >
              FuturePath
            </span>
            <span
              class="font-mono text-xs text-neutral-500 uppercase mt-0.5 leading-none"
            >
              Portal Siswa
            </span>
          </div>
        </NuxtLink>

        <button
          v-if="props.isOpen"
          type="button"
          class="lg:hidden min-h-11 min-w-11 flex items-center justify-center border border-neutral-900 rounded-md bg-white text-neutral-900 hover:bg-subtle transition-colors"
          aria-label="Tutup menu navigasi"
          @click="emit('close')"
        >
          <Icon name="lucide:x" class="w-5 h-5" />
        </button>
      </div>

      <!-- Navigation Groups -->
      <nav
        class="flex-1 overflow-y-auto px-2.5 lg:px-3 py-4 flex flex-col gap-5"
      >
        <div
          v-for="group in navGroups"
          :key="group.index"
          class="flex flex-col gap-1.5"
        >
          <!-- Section Index Header -->
          <div
            :class="[
              'items-center justify-between border-b border-neutral-900 pb-1 mb-1 px-1',
              props.isOpen ? 'flex' : 'flex md:hidden lg:flex',
            ]"
          >
            <span
              class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
            >
              {{ group.index }}
            </span>
          </div>

          <!-- Tablet Compact Divider -->
          <div
            v-if="!props.isOpen"
            class="hidden md:flex lg:hidden justify-center border-b border-neutral-300 pb-1 mb-1"
          >
            <span class="font-mono text-xs text-neutral-500">{{
              group.index.slice(0, 2)
            }}</span>
          </div>

          <!-- Group Links -->
          <NuxtLink
            v-for="item in group.items"
            :key="item.to"
            :to="item.to"
            :title="item.label"
            :class="[
              'flex items-center gap-2.5 min-h-11 px-3 rounded-md text-sm transition-all duration-100',
              !props.isOpen
                ? 'md:justify-center md:px-0 lg:justify-start lg:px-3'
                : '',
              isActive(item.to)
                ? 'bg-white text-neutral-900 font-medium border border-neutral-900 shadow-brutal-sm md:bg-sky-600 md:text-white lg:bg-white lg:text-neutral-900'
                : 'text-neutral-600 font-normal border border-transparent hover:bg-white hover:text-neutral-900 hover:border-neutral-900',
            ]"
            @click="emit('close')"
          >
            <Icon :name="item.icon" class="w-5 h-5 shrink-0" />
            <span
              :class="[
                'truncate',
                props.isOpen ? 'inline' : 'inline md:hidden lg:inline',
              ]"
            >
              {{ item.label }}
            </span>
          </NuxtLink>
        </div>
      </nav>
    </div>

    <!-- Footer Student Profile with Drop-up Menu (Profil, Alih Portal, & Keluar) -->
    <div
      ref="profileMenuRef"
      class="relative p-2.5 lg:p-3 border-t border-neutral-900 bg-white shrink-0"
    >
      <!-- Drop-up Menu -->
      <Transition
        enter-active-class="transition duration-150 ease-out"
        enter-from-class="opacity-0 translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-100 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 translate-y-2"
      >
        <div
          v-if="profileMenuOpen"
          role="menu"
          aria-label="Menu akun pengguna"
          :class="[
            'absolute bottom-full mb-2 z-50 bg-white border border-neutral-900 rounded-md shadow-brutal-sm p-1.5 space-y-1',
            props.isOpen
              ? 'left-2.5 right-2.5 lg:left-3 lg:right-3'
              : 'left-2.5 right-2.5 md:left-2.5 md:right-auto md:w-56 lg:left-3 lg:right-3 lg:w-auto',
          ]"
        >
          <NuxtLink
            to="/dashboard/profile"
            role="menuitem"
            class="w-full min-h-11 px-2.5 py-2 rounded-md text-sm font-medium text-neutral-900 hover:bg-subtle flex items-center gap-2.5 transition-colors"
            @click="handleProfileMenuNavigate"
          >
            <Icon name="lucide:user" class="w-4 h-4 text-neutral-600 shrink-0" />
            <span>Profil Saya</span>
          </NuxtLink>

          <NuxtLink
            v-if="isSuperAdmin"
            to="/bk/dashboard"
            role="menuitem"
            class="w-full min-h-11 px-2.5 py-2 rounded-md text-sm font-medium text-neutral-900 hover:bg-sky-50 hover:text-sky-800 flex items-center gap-2.5 transition-colors"
            @click="handleProfileMenuNavigate"
          >
            <Icon name="lucide:repeat" class="w-4 h-4 text-sky-700 shrink-0" />
            <span>Alih ke Portal Guru BK</span>
          </NuxtLink>

          <button
            type="button"
            role="menuitem"
            class="w-full min-h-11 px-2.5 py-2 rounded-md text-sm font-medium text-rose-900 hover:bg-rose-50 flex items-center gap-2.5 transition-colors text-left"
            @click="handleLogout"
          >
            <Icon name="lucide:log-out" class="w-4 h-4 shrink-0" />
            <span>Keluar</span>
          </button>
        </div>
      </Transition>

      <!-- Profile Trigger Button -->
      <button
        type="button"
        title="Menu Profil & Akun"
        aria-haspopup="menu"
        :aria-expanded="profileMenuOpen"
        :class="[
          'w-full flex items-center gap-2.5 min-h-11 p-1.5 rounded-md border border-neutral-900 bg-canvas hover:bg-sky-50 transition-colors text-left',
          !props.isOpen
            ? 'md:justify-center md:p-1 lg:justify-start lg:p-1.5'
            : '',
        ]"
        @click="profileMenuOpen = !profileMenuOpen"
      >
        <div
          class="w-8 h-8 rounded-sm bg-sky-600 text-white border border-neutral-900 flex items-center justify-center font-mono text-xs font-semibold overflow-hidden shrink-0"
        >
          <img
            v-if="userAvatar"
            :src="userAvatar"
            :alt="userName"
            class="w-full h-full object-cover"
          />
          <span v-else>{{ userInitial }}</span>
        </div>
        <div
          :class="[
            'flex-col min-w-0 flex-1',
            props.isOpen ? 'flex' : 'flex md:hidden lg:flex',
          ]"
        >
          <span
            class="text-sm font-medium text-neutral-900 truncate leading-tight"
            >{{ userName }}</span
          >
          <span class="font-mono text-xs text-neutral-500 uppercase truncate">{{
            studentSubtitle
          }}</span>
        </div>
        <Icon
          name="lucide:chevron-up"
          :class="[
            'w-4 h-4 text-neutral-500 shrink-0 transition-transform duration-150',
            profileMenuOpen ? 'rotate-180 text-neutral-900' : '',
            props.isOpen
              ? 'inline-block'
              : 'inline-block md:hidden lg:inline-block',
          ]"
        />
      </button>
    </div>
  </aside>

  <!-- Mobile Bottom Navigation Bar (< 768px) -->
  <nav
    aria-label="Navigasi utama mobile"
    class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-neutral-900"
  >
    <div class="grid grid-cols-4 h-16 px-1">
      <NuxtLink
        v-for="tab in mobileBottomItems"
        :key="tab.to"
        :to="tab.to"
        :class="[
          'flex flex-col items-center justify-center gap-1 min-h-11 min-w-11 transition-colors',
          isBottomTabActive(tab.to)
            ? 'text-sky-700 font-medium bg-sky-50 border-t-2 border-sky-600'
            : 'text-neutral-500 hover:text-neutral-900',
        ]"
      >
        <Icon :name="tab.icon" class="w-5 h-5" />
        <span class="font-mono text-xs leading-none">{{ tab.shortLabel }}</span>
      </NuxtLink>
    </div>
  </nav>
</template>
