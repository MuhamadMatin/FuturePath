<script setup lang="ts">
interface ConsultationSummary {
  id: string;
  title: string;
  status: string;
  created_at: string;
  updated_at?: string | null;
  snippet?: string;
  message_count?: number;
}

definePageMeta({ layout: "dashboard", middleware: ["auth"] });

useSeoMeta({
  title:
    "Riwayat Konsultasi Pendidikan - Cek Saran Studi Sebelumnya | FuturePath",
  description:
    "Baca lagi obrolan dan saran-saran dari sesi konsultasi pendidikan AI sebelumnya. Lihat rekomendasi jurusan, beasiswa, dan jalur studimu.",
  ogTitle: "Riwayat Konsultasi Pendidikan - FuturePath",
  ogDescription:
    "Lihat semua riwayat konsultasi pendidikanmu dan lanjutkan diskusi yang belum selesai.",
  ogUrl: "/education/consultant/history",
  robots: "noindex, nofollow",
});

const loading = ref(true);
const consultations = ref<ConsultationSummary[]>([]);
const searchQuery = ref("");
const { authFetch } = useAuthFetch();
const { userName } = useGetUsername();

const eduConsultations = computed(() =>
  consultations.value.filter((c) => c.title?.startsWith("[Pendidikan]")),
);

const filteredConsultations = computed(() => {
  if (!searchQuery.value.trim()) return eduConsultations.value;
  const q = searchQuery.value.toLowerCase();
  return eduConsultations.value.filter(
    (c) =>
      c.title?.toLowerCase().includes(q) ||
      (c.snippet ? c.snippet.toLowerCase().includes(q) : false),
  );
});

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusMeta(status: string): { label: string; classes: string } {
  if (status === "pending_bk") {
    return {
      label: "MENUNGGU BK",
      classes: "bg-amber-100 text-amber-900 border-neutral-900",
    };
  }
  if (status === "verified_bk") {
    return {
      label: "DIVERIFIKASI BK",
      classes: "bg-emerald-100 text-emerald-900 border-neutral-900",
    };
  }
  if (status === "bk_takeover") {
    return {
      label: "DIAMBIL ALIH BK",
      classes: "bg-sky-100 text-sky-700 border-neutral-900",
    };
  }
  if (status === "completed") {
    return {
      label: "SELESAI",
      classes: "bg-subtle text-neutral-700 border-neutral-900",
    };
  }
  return {
    label: "DRAF AI",
    classes: "bg-amber-50 text-amber-900 border-neutral-900",
  };
}

onMounted(async () => {
  try {
    const data = await authFetch<ConsultationSummary[]>(
      "/api/history/consultations",
    );
    consultations.value = data;
  } catch (err: unknown) {
    console.error("Failed to fetch consultations:", err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <!-- Header -->
    <header class="space-y-4">
      <div
        class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-900 pb-3"
      >
        <div class="space-y-1">
          <span
            class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-500"
          >
            ARSIP KONSULTASI PENDIDIKAN
          </span>
          <h1
            class="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900"
          >
            Riwayat Konsultasi Pendidikan
          </h1>
          <p class="text-sm font-light text-neutral-600">
            Halo
            <strong class="font-medium text-neutral-900">{{ userName }}</strong
            >, berikut catatan diskusi jurusan, kampus, dan beasiswamu.
          </p>
        </div>

        <NuxtLink
          to="/education/consultant"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100 shrink-0"
        >
          <Icon name="lucide:plus" class="w-4 h-4" />
          <span>Konsultasi Baru</span>
        </NuxtLink>
      </div>

      <!-- Search & Quick Switch -->
      <div
        class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <div class="relative flex-1">
          <Icon
            name="lucide:search"
            class="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Telusuri percakapan pendidikan..."
            class="w-full min-h-11 pl-10 pr-3.5 py-2.5 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1"
          />
        </div>

        <NuxtLink
          to="/career/consultant/history"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 bg-white text-neutral-900 text-xs font-mono uppercase border border-neutral-900 rounded-md hover:bg-subtle transition-colors shrink-0"
        >
          <Icon name="lucide:briefcase" class="w-4 h-4" />
          <span>Riwayat Karir</span>
        </NuxtLink>
      </div>
    </header>

    <!-- Loading Skeleton -->
    <div
      v-if="loading"
      class="bg-white border border-neutral-900 rounded-md divide-y divide-neutral-300"
    >
      <div
        v-for="i in 4"
        :key="i"
        class="p-4 flex items-center gap-4 animate-pulse"
      >
        <div
          class="w-10 h-10 bg-subtle border border-neutral-300 rounded-sm shrink-0"
        />
        <div class="flex-1 space-y-2">
          <div class="h-4 bg-neutral-200 rounded-sm w-2/3" />
          <div class="h-3 bg-subtle rounded-sm w-full" />
        </div>
        <div class="h-6 bg-subtle rounded-sm w-20 shrink-0" />
      </div>
    </div>

    <!-- Empty State -->
    <UiEmptyState
      v-else-if="filteredConsultations.length === 0 && !searchQuery"
      title="Belum Ada Riwayat Konsultasi Pendidikan"
      description="Mulai diskusi pertamamu mengenai jurusan kuliah, jalur SNBP/SNBT, atau peluang beasiswa."
    >
      <template #icon>
        <Icon name="lucide:graduation-cap" class="w-6 h-6 text-neutral-700" />
      </template>
      <template #action>
        <NuxtLink
          to="/education/consultant"
          class="inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
        >
          <Icon name="lucide:graduation-cap" class="w-4 h-4" />
          <span>Mulai Konsultasi Pendidikan</span>
        </NuxtLink>
      </template>
    </UiEmptyState>

    <!-- Search Empty -->
    <div
      v-else-if="filteredConsultations.length === 0 && searchQuery"
      class="bg-white border border-neutral-900 rounded-md p-8 text-center"
    >
      <p class="text-sm text-neutral-600">
        Tidak ditemukan konsultasi yang sesuai dengan "<strong
          class="font-medium text-neutral-900"
          >{{ searchQuery }}</strong
        >".
      </p>
    </div>

    <!-- Consultation List -->
    <section
      v-else
      class="bg-white border border-neutral-900 rounded-md divide-y divide-neutral-300"
    >
      <NuxtLink
        v-for="c in filteredConsultations"
        :key="c.id"
        :to="`/education/consultant/history/${c.id}`"
        class="group flex items-center gap-4 p-4 hover:bg-sky-50 transition-colors"
      >
        <div
          class="w-10 h-10 rounded-sm bg-subtle border border-neutral-900 flex items-center justify-center shrink-0"
        >
          <Icon name="lucide:graduation-cap" class="w-5 h-5 text-neutral-900" />
        </div>

        <div class="flex-1 min-w-0 space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <h2
              class="text-sm md:text-base font-medium text-neutral-900 group-hover:text-sky-700 truncate"
            >
              {{ c.title }}
            </h2>
            <span
              :class="[
                'shrink-0 px-2 py-0.5 border rounded-sm font-mono text-xs uppercase',
                getStatusMeta(c.status).classes,
              ]"
            >
              {{ getStatusMeta(c.status).label }}
            </span>
          </div>
          <p
            v-if="c.snippet"
            class="text-xs md:text-sm font-light text-neutral-600 truncate"
          >
            {{ c.snippet }}
          </p>
        </div>

        <div class="flex items-center gap-3 shrink-0">
          <span class="hidden sm:block font-mono text-xs text-neutral-500">
            {{ formatDate(c.created_at) }}
          </span>
          <Icon
            name="lucide:chevron-right"
            class="w-4 h-4 text-neutral-600 group-hover:translate-x-0.5 transition-transform"
          />
        </div>
      </NuxtLink>
    </section>

    <!-- Footer Count -->
    <footer
      v-if="eduConsultations.length > 0"
      class="flex items-center justify-between pt-2 border-t border-neutral-300 font-mono text-xs text-neutral-500"
    >
      <span>TOTAL {{ eduConsultations.length }} SESI PENDIDIKAN</span>
      <span v-if="searchQuery"
        >{{ filteredConsultations.length }} HASIL PENCARIAN</span
      >
    </footer>
  </div>
</template>
