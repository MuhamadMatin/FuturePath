<script setup lang="ts">
const sidebarOpen = ref(false);
const route = useRoute();

const activeConsultationId = useState<string | null>(
  "active-consultation-id",
  () => null,
);
const activeConsultationStatus = useState<string>(
  "active-consultation-status",
  () => "ai_draft",
);
const activeConsultationAiPaused = useState<boolean>(
  "active-consultation-ai-paused",
  () => false,
);
const consultationEscalating = useState<boolean>(
  "consultation-escalating",
  () => false,
);
const consultationEscalationTrigger = useState<number>(
  "consultation-escalation-trigger",
  () => 0,
);

const isConsultationChatPage = computed(() => {
  return (
    route.path === "/curhat" ||
    route.path === "/career/consultant" ||
    route.path === "/education/consultant" ||
    route.path.startsWith("/career/consultant/history/") ||
    route.path.startsWith("/education/consultant/history/")
  );
});

const consultationHistoryPath = computed(() => {
  if (route.path.startsWith("/education/consultant")) {
    return "/education/consultant/history";
  }
  return "/career/consultant/history";
});

const consultationSessionLabel = computed(() => {
  const domain =
    route.path === "/curhat"
      ? "RUANG CURHAT AI + BK"
      : route.path.startsWith("/education/consultant")
        ? "KONSULTASI PENDIDIKAN"
        : "KONSULTASI KARIR";
  if (activeConsultationId.value) {
    return `${activeConsultationId.value.slice(0, 6).toUpperCase()} • ${domain}`;
  }
  return domain;
});

const navbarBkButtonLabel = computed(() => {
  if (consultationEscalating.value) return "Menghubungkan...";
  if (
    activeConsultationAiPaused.value ||
    activeConsultationStatus.value === "bk_takeover"
  ) {
    return "Didampingi Guru BK";
  }
  if (activeConsultationStatus.value === "pending_bk") {
    return "Menunggu Guru BK";
  }
  if (activeConsultationStatus.value === "verified_bk") {
    return "Diverifikasi BK";
  }
  return "Hubungkan ke Guru BK";
});

const isNavbarBkEscalated = computed(() => {
  return (
    activeConsultationAiPaused.value ||
    activeConsultationStatus.value === "pending_bk" ||
    activeConsultationStatus.value === "bk_takeover" ||
    activeConsultationStatus.value === "verified_bk"
  );
});

function handleNavbarRequestBk() {
  if (consultationEscalating.value) return;
  consultationEscalationTrigger.value += 1;
}

const activeSectionLabel = computed(() => {
  const path = route.path;
  if (path === "/dashboard") return "DASHBOARD SISWA";
  if (path.startsWith("/dashboard/profile"))
    return "PROFIL SAYA & GROUNDING AI";
  if (path === "/curhat") return "RUANG CURHAT AI + BK";
  if (path.startsWith("/career/consultant/history"))
    return "RIWAYAT KONSULTASI KARIR";
  if (path.startsWith("/career/consultant")) return "KONSULTASI KARIR AI";
  if (path.startsWith("/education/consultant/history"))
    return "RIWAYAT KONSULTASI PENDIDIKAN";
  if (path.startsWith("/education/consultant"))
    return "KONSULTASI PENDIDIKAN AI";
  if (path.startsWith("/career/interview/history"))
    return "RIWAYAT WAWANCARA KERJA";
  if (path.startsWith("/career/interview")) return "SIMULASI WAWANCARA KERJA";
  if (path.startsWith("/education/interview/history"))
    return "RIWAYAT WAWANCARA BEASISWA";
  if (path.startsWith("/education/interview"))
    return "SIMULASI WAWANCARA BEASISWA";
  return "PORTAL SISWA FUTUREPATH";
});
</script>

<template>
  <div class="min-h-screen bg-canvas text-ink font-sans flex">
    <DashboardSidebar :is-open="sidebarOpen" @close="sidebarOpen = false" />

    <div class="flex-1 flex flex-col min-h-screen min-w-0 md:pl-20 lg:pl-60">
      <!-- Topbar Header (Mobile 56px -> Tablet & Desktop 56px) -->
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

            <NuxtLink to="/dashboard" class="md:hidden flex items-center gap-2">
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
                {{
                  isConsultationChatPage
                    ? consultationSessionLabel
                    : activeSectionLabel
                }}
              </span>
            </div>
          </div>

          <!-- Right: Consultation Controls in Navbar on Tablet & Desktop -->
          <div
            v-if="isConsultationChatPage"
            class="hidden md:flex items-center gap-2 shrink-0"
          >
            <NuxtLink
              :to="consultationHistoryPath"
              title="Riwayat Konsultasi"
              class="inline-flex items-center justify-center gap-1.5 h-9 px-2.5 bg-white hover:bg-subtle text-neutral-900 font-mono text-xs font-medium uppercase border border-neutral-900 rounded shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all shrink-0"
            >
              <Icon name="lucide:history" class="w-4 h-4 shrink-0" />
              <span class="hidden lg:inline">Riwayat</span>
            </NuxtLink>

            <button
              type="button"
              :disabled="consultationEscalating"
              :class="[
                'inline-flex items-center justify-center gap-1.5 h-9 px-3 border border-neutral-900 rounded text-xs font-medium active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all whitespace-nowrap shrink-0 disabled:opacity-60',
                isNavbarBkEscalated
                  ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-950 shadow-brutal-sm'
                  : 'bg-neutral-900 hover:bg-neutral-800 text-white shadow-brutal-accent',
              ]"
              @click="handleNavbarRequestBk"
            >
              <Icon
                :name="
                  consultationEscalating
                    ? 'lucide:loader-2'
                    : isNavbarBkEscalated
                      ? 'lucide:badge-check'
                      : 'lucide:user-check'
                "
                :class="[
                  'w-4 h-4 shrink-0',
                  consultationEscalating ? 'animate-spin' : '',
                  isNavbarBkEscalated ? 'text-emerald-800' : 'text-emerald-200',
                ]"
              />
              <span>{{ navbarBkButtonLabel }}</span>
            </button>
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
  </div>
</template>
