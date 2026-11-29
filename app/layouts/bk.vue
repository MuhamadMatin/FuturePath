<script setup lang="ts">
interface BkNavItem {
  to: string;
  label: string;
  shortLabel: string;
  icon: string;
}

interface BkNavGroup {
  index: string;
  items: BkNavItem[];
}

const route = useRoute();
const supabase = useSupabaseClient();
const user = useSupabaseUser();
const { userName } = useGetUsername();
const {
  role,
  canManageTeachers,
  isSuperAdmin,
  fetchUserRole,
  clearUserRole,
} = useUserRole();

const sidebarOpen = ref(false);
const profileMenuOpen = ref(false);
const profileMenuRef = ref<HTMLElement | null>(null);

const userInitial = computed(() =>
  (userName.value || "G").charAt(0).toUpperCase(),
);

const userAvatar = computed(() => {
  const metadata = user.value?.user_metadata as
    | Record<string, unknown>
    | undefined;
  return typeof metadata?.avatar_url === "string" ? metadata.avatar_url : "";
});

const roleSubtitle = computed(() => {
  if (role.value === "super_admin") return "SUPER ADMIN";
  if (role.value === "admin") return "ADMIN SEKOLAH";
  if (role.value === "head_teacher") return "KEPALA GURU BK";
  return "GURU BK";
});

const navGroups = computed<BkNavGroup[]>(() => {
  const groups: BkNavGroup[] = [
    {
      index: "01 / VERIFIKASI",
      items: [
        {
          to: "/bk/dashboard",
          label: "Antrean Kasus",
          shortLabel: "Antrean",
          icon: "lucide:inbox",
        },
      ],
    },
    {
      index: "02 / DATA SISWA",
      items: [
        {
          to: "/bk/siswa",
          label: "Siswa Binaan",
          shortLabel: "Siswa",
          icon: "lucide:users",
        },
      ],
    },
  ];

  if (canManageTeachers.value) {
    groups.push({
      index: "03 / MANAJEMEN",
      items: [
        {
          to: "/bk/kelola-guru",
          label: "Kelola Guru BK",
          shortLabel: "Guru BK",
          icon: "lucide:user-cog",
        },
      ],
    });
  }

  return groups;
});

const mobileBottomItems = computed<BkNavItem[]>(() => {
  const items: BkNavItem[] = [
    {
      to: "/bk/dashboard",
      label: "Antrean",
      shortLabel: "Antrean",
      icon: "lucide:inbox",
    },
    {
      to: "/bk/siswa",
      label: "Siswa",
      shortLabel: "Siswa",
      icon: "lucide:users",
    },
  ];

  if (canManageTeachers.value) {
    items.push({
      to: "/bk/kelola-guru",
      label: "Kelola Guru",
      shortLabel: "Guru BK",
      icon: "lucide:user-cog",
    });
  }

  if (isSuperAdmin.value) {
    items.push({
      to: "/dashboard",
      label: "Portal Siswa",
      shortLabel: "Siswa UI",
      icon: "lucide:graduation-cap",
    });
  }

  return items;
});

const activeSectionLabel = computed(() => {
  if (route.path.startsWith("/dashboard/profile")) {
    return "PROFIL SAYA";
  }
  if (route.path.startsWith("/bk/tinjauan/")) {
    return "TINJAUAN DETAIL & KEPUTUSAN BK";
  }
  if (route.path.startsWith("/bk/siswa")) {
    return "DIREKTORI SISWA BINAAN";
  }
  if (route.path.startsWith("/bk/kelola-guru")) {
    return "KELOLA AKUN GURU BK";
  }
  return "DASBOR ANTREAN VERIFIKASI BK";
});

function isActive(path: string): boolean {
  if (path === "/bk/dashboard") {
    return (
      route.path === "/bk/dashboard" || route.path.startsWith("/bk/tinjauan/")
    );
  }
  return route.path === path || route.path.startsWith(`${path}/`);
}

async function handleLogout() {
  profileMenuOpen.value = false;
  sidebarOpen.value = false;
  clearUserRole();
  await supabase.auth.signOut();
  await navigateTo("/login");
}

function handleSwitchToStudentPortal() {
  profileMenuOpen.value = false;
  sidebarOpen.value = false;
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
  <div class="min-h-screen bg-canvas text-ink font-sans flex">
    <!-- Backdrop Drawer (Mobile & Tablet Flyout — Identik Layout Siswa) -->
    <Transition
      enter-active-class="transition-opacity duration-150"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-150"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 bg-neutral-900/40 z-40 lg:hidden"
        @click="sidebarOpen = false"
      />
    </Transition>

    <!-- Responsive Sidebar: Mobile Drawer -> Tablet Icon Rail (80px) -> Desktop Fixed Sidebar (240px) -->
    <aside
      :class="[
        'fixed top-0 left-0 z-50 h-screen bg-subtle border-r border-neutral-900 flex flex-col justify-between transition-transform duration-150 ease-out select-none',
        sidebarOpen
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
            to="/bk/dashboard"
            :class="[
              'flex items-center gap-2.5 min-h-11',
              !sidebarOpen ? 'md:mx-auto lg:mx-0' : '',
            ]"
            @click="sidebarOpen = false"
          >
            <div
              class="w-9 h-9 bg-sky-600 text-white border border-neutral-900 rounded-sm shadow-brutal-sm flex items-center justify-center shrink-0"
            >
              <span class="font-mono text-xs font-bold tracking-tight">FP</span>
            </div>
            <div
              :class="[
                'flex-col',
                sidebarOpen ? 'flex' : 'flex md:hidden lg:flex',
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
                Portal Guru BK
              </span>
            </div>
          </NuxtLink>

          <button
            v-if="sidebarOpen"
            type="button"
            class="lg:hidden min-h-11 min-w-11 flex items-center justify-center border border-neutral-900 rounded-md bg-white text-neutral-900 hover:bg-subtle transition-colors"
            aria-label="Tutup menu navigasi"
            @click="sidebarOpen = false"
          >
            <Icon name="lucide:x" class="w-5 h-5" />
          </button>
        </div>

        <!-- Navigation Groups -->
        <nav
          aria-label="Navigasi Portal Guru BK"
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
                sidebarOpen ? 'flex' : 'flex md:hidden lg:flex',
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
              v-if="!sidebarOpen"
              class="hidden md:flex lg:hidden justify-center border-b border-neutral-300 pb-1 mb-1"
            >
              <span class="font-mono text-xs text-neutral-500">
                {{ group.index.slice(0, 2) }}
              </span>
            </div>

            <!-- Group Links -->
            <NuxtLink
              v-for="item in group.items"
              :key="item.to"
              :to="item.to"
              :title="item.label"
              :class="[
                'flex items-center gap-2.5 min-h-11 px-3 rounded-md text-sm transition-all duration-100',
                !sidebarOpen
                  ? 'md:justify-center md:px-0 lg:justify-start lg:px-3'
                  : '',
                isActive(item.to)
                  ? 'bg-white text-neutral-900 font-medium border border-neutral-900 shadow-brutal-sm md:bg-sky-600 md:text-white lg:bg-white lg:text-neutral-900'
                  : 'text-neutral-600 font-normal border border-transparent hover:bg-white hover:text-neutral-900 hover:border-neutral-900',
              ]"
              @click="sidebarOpen = false"
            >
              <Icon :name="item.icon" class="w-5 h-5 shrink-0" />
              <span
                :class="[
                  'truncate',
                  sidebarOpen ? 'inline' : 'inline md:hidden lg:inline',
                ]"
              >
                {{ item.label }}
              </span>
            </NuxtLink>
          </div>
        </nav>
      </div>

      <!-- Footer Counselor Profile with Drop-up Menu (Alih Portal & Keluar) -->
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
              sidebarOpen
                ? 'left-2.5 right-2.5 lg:left-3 lg:right-3'
                : 'left-2.5 right-2.5 md:left-2.5 md:right-auto md:w-56 lg:left-3 lg:right-3 lg:w-auto',
            ]"
          >
            <div class="px-2.5 py-1.5 border-b border-neutral-300">
              <p class="text-xs font-semibold text-neutral-900 truncate">
                {{ userName }}
              </p>
              <p class="font-mono text-xs text-sky-700 uppercase truncate">
                {{ roleSubtitle }}
              </p>
            </div>

            <NuxtLink
              to="/dashboard/profile?portal=bk"
              role="menuitem"
              class="w-full min-h-11 px-2.5 py-2 rounded-md text-sm font-medium text-neutral-900 hover:bg-subtle flex items-center gap-2.5 transition-colors"
              @click="handleSwitchToStudentPortal"
            >
              <Icon
                name="lucide:user"
                class="w-4 h-4 text-neutral-600 shrink-0"
              />
              <span>Profil Saya</span>
            </NuxtLink>

            <NuxtLink
              v-if="isSuperAdmin"
              to="/dashboard"
              role="menuitem"
              class="w-full min-h-11 px-2.5 py-2 rounded-md text-sm font-medium text-neutral-900 hover:bg-sky-50 hover:text-sky-800 flex items-center gap-2.5 transition-colors"
              @click="handleSwitchToStudentPortal"
            >
              <Icon
                name="lucide:repeat"
                class="w-4 h-4 text-sky-700 shrink-0"
              />
              <span>Alih ke Portal Siswa</span>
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
          title="Menu Akun & Alih Portal"
          aria-haspopup="menu"
          :aria-expanded="profileMenuOpen"
          :class="[
            'w-full flex items-center gap-2.5 min-h-11 p-1.5 rounded-md border border-neutral-900 bg-canvas hover:bg-sky-50 transition-colors text-left',
            !sidebarOpen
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
              sidebarOpen ? 'flex' : 'flex md:hidden lg:flex',
            ]"
          >
            <span
              class="text-sm font-medium text-neutral-900 truncate leading-tight"
            >
              {{ userName }}
            </span>
            <span
              class="font-mono text-xs text-neutral-500 uppercase truncate"
            >
              {{ roleSubtitle }}
            </span>
          </div>
          <Icon
            name="lucide:chevron-up"
            :class="[
              'w-4 h-4 text-neutral-500 shrink-0 transition-transform duration-150',
              profileMenuOpen ? 'rotate-180 text-neutral-900' : '',
              sidebarOpen ? 'inline-block' : 'inline-block md:hidden lg:inline-block',
            ]"
          />
        </button>
      </div>
    </aside>

    <!-- Main Column (Identik Offset & Topbar Layout Siswa) -->
    <div class="flex-1 flex flex-col min-h-screen min-w-0 md:pl-20 lg:pl-60">
      <!-- Topbar Header (56px) -->
      <header
        class="sticky top-0 z-30 h-14 bg-white border-b border-neutral-900"
      >
        <div
          class="h-full px-4 md:px-6 lg:px-8 flex items-center justify-between gap-3"
        >
          <!-- Left: Drawer Toggle + Mobile Brand / Desktop Context -->
          <div class="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              class="lg:hidden min-h-11 min-w-11 -ml-2 flex items-center justify-center rounded-md text-neutral-900 hover:bg-subtle transition-colors"
              aria-label="Buka menu navigasi"
              @click="sidebarOpen = true"
            >
              <Icon name="lucide:menu" class="w-5 h-5" />
            </button>

            <NuxtLink
              to="/bk/dashboard"
              class="md:hidden flex items-center gap-2"
            >
              <span
                class="px-1.5 py-0.5 bg-sky-600 text-white border border-neutral-900 rounded-sm font-mono text-xs font-bold"
              >
                FP
              </span>
              <span
                class="text-base font-semibold tracking-tight text-neutral-900"
              >
                FuturePath
              </span>
            </NuxtLink>

            <div class="hidden md:flex items-center gap-2 min-w-0">
              <span
                class="font-mono text-xs font-semibold uppercase tracking-wider text-neutral-900 truncate"
              >
                {{ activeSectionLabel }}
              </span>
            </div>
          </div>
        </div>
      </header>

      <!-- Main Workspace Canvas -->
      <main
        class="flex-1 w-full px-4 py-5 pb-24 md:px-6 md:py-6 md:pb-8 lg:px-8 lg:py-8"
      >
        <div class="max-w-7xl mx-auto w-full">
          <slot />
        </div>
      </main>
    </div>

    <!-- Mobile Bottom Navigation Bar (< 768px — Identik Layout Siswa) -->
    <nav
      aria-label="Navigasi utama mobile Portal Guru BK"
      class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-neutral-900"
    >
      <div class="grid grid-flow-col auto-cols-fr h-16 px-1">
        <NuxtLink
          v-for="tab in mobileBottomItems"
          :key="tab.to"
          :to="tab.to"
          :class="[
            'flex flex-col items-center justify-center gap-1 min-h-11 min-w-11 transition-colors',
            isActive(tab.to)
              ? 'text-sky-700 font-medium bg-sky-50 border-t-2 border-sky-600'
              : 'text-neutral-500 hover:text-neutral-900',
          ]"
        >
          <Icon :name="tab.icon" class="w-5 h-5" />
          <span class="font-mono text-xs leading-none">{{
            tab.shortLabel
          }}</span>
        </NuxtLink>
      </div>
    </nav>
  </div>
</template>
