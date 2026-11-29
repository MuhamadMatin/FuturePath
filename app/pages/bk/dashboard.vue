<script setup lang="ts">
interface QueueMetrics {
  total: number;
  pendingReview: number;
  inTakeover: number;
  highUrgency: number;
  verified: number;
}

interface QueueStudentInfo {
  id: string;
  full_name: string;
  username: string | null;
  major: string | null;
  institution: string | null;
}

interface QueueCaseItem {
  id: string;
  title: string;
  status: string;
  session_type: string;
  urgency: string;
  topic_category: string | null;
  ai_summary: string[];
  ai_suggested_action: string | null;
  is_ai_paused: boolean;
  escalated_at: string | null;
  created_at: string;
  updated_at: string | null;
  student: QueueStudentInfo;
}

interface QueueApiResponse {
  metrics: QueueMetrics;
  items: QueueCaseItem[];
}

definePageMeta({
  layout: "bk",
  middleware: ["role"],
  allowedRoles: ["teacher", "head_teacher", "admin", "super_admin"],
});

useSeoMeta({
  title: "Dasbor Antrean & Verifikasi Kasus Siswa - Portal Guru BK | FuturePath",
  description:
    "Pusat audit saran sementara AI dan pengambilan keputusan resmi Guru BK FuturePath.",
  robots: "noindex, nofollow",
});

const { authFetch } = useAuthFetch();

const loading = ref(true);
const errorMsg = ref<string | null>(null);
const searchQuery = ref("");
const activeStatusFilter = ref("all");
const activeSessionType = ref("all");

const metrics = ref<QueueMetrics>({
  total: 0,
  pendingReview: 0,
  inTakeover: 0,
  highUrgency: 0,
  verified: 0,
});
const allItems = ref<QueueCaseItem[]>([]);

const statusTabs = [
  { key: "all", label: "Semua" },
  { key: "high", label: "Prioritas Tinggi" },
  { key: "pending_bk", label: "Menunggu BK" },
  { key: "bk_takeover", label: "Diambil Alih" },
  { key: "ai_draft", label: "Draf AI" },
  { key: "verified_bk", label: "Diverifikasi" },
];

const sessionTypeOptions = [
  { key: "all", label: "Semua Layanan" },
  { key: "curhat", label: "Ruang Curhat" },
  { key: "karir", label: "Konsultasi Karir" },
  { key: "pendidikan", label: "Konsultasi Pendidikan" },
];

const filteredItems = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();

  return allItems.value.filter((item) => {
    if (activeStatusFilter.value === "high") {
      if (item.urgency !== "high" || item.status === "completed") return false;
    } else if (activeStatusFilter.value === "ai_draft") {
      if (item.status !== "ai_draft" && item.status !== "active") return false;
    } else if (activeStatusFilter.value === "bk_takeover") {
      if (item.status !== "bk_takeover" && !item.is_ai_paused) return false;
    } else if (
      activeStatusFilter.value !== "all" &&
      item.status !== activeStatusFilter.value
    ) {
      return false;
    }

    if (
      activeSessionType.value !== "all" &&
      item.session_type !== activeSessionType.value
    ) {
      return false;
    }

    if (q) {
      const hay = [
        item.title,
        item.student.full_name,
        item.student.username || "",
        item.student.major || "",
        item.student.institution || "",
        item.topic_category || "",
        item.ai_suggested_action || "",
        ...item.ai_summary,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
});

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] || ""}${parts[1]?.[0] || ""}`.toUpperCase();
  }
  return (name.slice(0, 2) || "SW").toUpperCase();
}

function getSessionTag(type: string): { label: string; classes: string } {
  if (type === "curhat") {
    return {
      label: "[CURHAT]",
      classes: "text-rose-800 bg-rose-50 border-neutral-900",
    };
  }
  if (type === "pendidikan") {
    return {
      label: "[PENDIDIKAN]",
      classes: "text-amber-900 bg-amber-50 border-neutral-900",
    };
  }
  return {
    label: "[KARIR]",
    classes: "text-sky-800 bg-sky-50 border-neutral-900",
  };
}

function getStatusBadge(item: QueueCaseItem): { label: string; classes: string } {
  if (item.status === "bk_takeover" || item.is_ai_paused) {
    return {
      label: "DIAMBIL ALIH BK",
      classes: "bg-sky-100 text-sky-900 border-neutral-900",
    };
  }
  if (item.status === "verified_bk") {
    return {
      label: "DIVERIFIKASI BK",
      classes: "bg-emerald-100 text-emerald-950 border-neutral-900",
    };
  }
  if (item.status === "completed") {
    return {
      label: "SELESAI",
      classes: "bg-subtle text-neutral-700 border-neutral-900",
    };
  }
  if (item.status === "pending_bk") {
    return item.urgency === "high"
      ? {
          label: "URGENT • PRIORITAS TINGGI",
          classes: "bg-rose-100 text-rose-900 border-neutral-900",
        }
      : {
          label: "MENUNGGU TINJAUAN BK",
          classes: "bg-amber-100 text-amber-950 border-neutral-900",
        };
  }
  return {
    label: "DRAF AI",
    classes: "bg-white text-neutral-700 border-neutral-400",
  };
}

function formatRelativeDate(dateStr: string | null): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "Baru saja";
  if (diffMins < 60) return `${diffMins} mnt lalu`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

async function fetchQueue() {
  loading.value = true;
  errorMsg.value = null;
  try {
    const data = await authFetch<QueueApiResponse>("/api/bk/queue");
    metrics.value = data.metrics;
    allItems.value = data.items || [];
  } catch (err: unknown) {
    console.error("[BK Queue] Failed to fetch:", err);
    errorMsg.value =
      "Gagal memuat antrean kasus siswa. Pastikan migrasi 005 & 006 sudah dijalankan di Supabase.";
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void fetchQueue();
});
</script>

<template>
  <div class="space-y-6">
    <!-- Top Header -->
    <section
      class="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-900 pb-5"
    >
      <div class="space-y-1.5">
        <p class="font-mono text-xs uppercase tracking-wider text-neutral-500">
          01 / WORKSPACE VERIFIKASI KONSELOR • DASBOR ANTREAN UTAMA
        </p>
        <h1
          class="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900"
        >
          Dasbor Antrean &amp; Verifikasi Kasus Siswa
        </h1>
        <p class="text-sm font-light text-neutral-600 max-w-2xl leading-relaxed">
          Pusat audit saran sementara AI dan pengambilan keputusan resmi Guru BK.
          Prioritaskan sesi yang berstatus mendesak atau menunggu tinjauan.
        </p>
      </div>

      <button
        type="button"
        :disabled="loading"
        class="self-start md:self-auto inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 bg-white hover:bg-subtle text-neutral-900 font-mono text-xs font-semibold uppercase border border-neutral-900 rounded-md shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50"
        @click="fetchQueue"
      >
        <Icon
          name="lucide:refresh-cw"
          :class="['w-4 h-4 shrink-0', loading ? 'animate-spin' : '']"
        />
        <span>Muat Ulang Antrean</span>
      </button>
    </section>

    <!-- 4-Column Metric Strip -->
    <section
      aria-label="Indikator antrean harian"
      class="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4"
    >
      <article
        class="bg-white border border-neutral-900 rounded-md p-4 shadow-brutal-sm flex flex-col justify-between gap-2"
      >
        <div class="flex items-center justify-between">
          <span class="font-mono text-xs uppercase text-neutral-500">
            Total Kasus
          </span>
          <Icon name="lucide:inbox" class="w-4 h-4 text-neutral-600" />
        </div>
        <p class="font-mono text-2xl md:text-3xl font-semibold text-neutral-900">
          {{ metrics.total }}
        </p>
        <span class="text-xs text-neutral-600">Seluruh sesi aktif &amp; arsip</span>
      </article>

      <article
        class="bg-white border border-neutral-900 rounded-md p-4 shadow-brutal-sm flex flex-col justify-between gap-2"
      >
        <div class="flex items-center justify-between">
          <span class="font-mono text-xs uppercase text-amber-900 font-semibold">
            Menunggu BK
          </span>
          <Icon name="lucide:clock" class="w-4 h-4 text-amber-800" />
        </div>
        <p class="font-mono text-2xl md:text-3xl font-semibold text-neutral-900">
          {{ metrics.pendingReview }}
        </p>
        <span class="text-xs text-amber-900">Perlu verifikasi konselor</span>
      </article>

      <article
        class="bg-white border border-neutral-900 rounded-md p-4 shadow-brutal-sm flex flex-col justify-between gap-2"
      >
        <div class="flex items-center justify-between">
          <span class="font-mono text-xs uppercase text-sky-800 font-semibold">
            Diambil Alih
          </span>
          <Icon name="lucide:message-square-dot" class="w-4 h-4 text-sky-700" />
        </div>
        <p class="font-mono text-2xl md:text-3xl font-semibold text-neutral-900">
          {{ metrics.inTakeover }}
        </p>
        <span class="text-xs text-sky-900">AI dijeda • chat langsung BK</span>
      </article>

      <article
        class="bg-rose-50 border border-neutral-900 rounded-md p-4 shadow-brutal-sm flex flex-col justify-between gap-2"
      >
        <div class="flex items-center justify-between gap-1">
          <span class="font-mono text-xs uppercase text-rose-900 font-semibold">
            Prioritas Tinggi
          </span>
          <span
            class="px-1.5 py-0.5 bg-white border border-neutral-900 rounded-sm font-mono text-xs text-rose-900 font-semibold"
          >
            URGENT
          </span>
        </div>
        <p class="font-mono text-2xl md:text-3xl font-semibold text-rose-900">
          {{ metrics.highUrgency }}
        </p>
        <span class="text-xs text-rose-900">Butuh tindakan segera</span>
      </article>
    </section>

    <!-- Guardrail Notice -->
    <aside
      class="bg-amber-50 border border-neutral-900 rounded-md px-4 py-3 flex items-start gap-3"
    >
      <span
        class="px-2 py-0.5 bg-amber-100 border border-neutral-900 rounded-sm font-mono text-xs font-semibold uppercase text-amber-950 shrink-0"
      >
        GUARDRAIL BK
      </span>
      <p class="text-xs sm:text-sm text-amber-950 leading-relaxed">
        Seluruh ringkasan dan respons AI bersifat <strong>saran sementara</strong>.
        Guru BK memegang otoritas penuh untuk memverifikasi, mengoreksi, atau
        mengambil alih sesi siswa secara langsung.
      </p>
    </aside>

    <!-- Search & Filter Bar -->
    <section
      class="bg-white border border-neutral-900 rounded-md p-4 space-y-3 shadow-brutal-sm"
    >
      <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div class="md:col-span-8 relative flex items-center">
          <Icon
            name="lucide:search"
            class="w-4 h-4 text-neutral-500 absolute left-3.5 pointer-events-none"
          />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama siswa, jurusan, topik percakapan, atau ringkasan AI..."
            class="w-full min-h-11 pl-10 pr-3.5 py-2 bg-canvas border border-neutral-900 rounded-md text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>

        <div class="md:col-span-4">
          <select
            v-model="activeSessionType"
            aria-label="Filter kategori layanan"
            class="w-full min-h-11 px-3 py-2 bg-canvas border border-neutral-900 rounded-md text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
          >
            <option
              v-for="opt in sessionTypeOptions"
              :key="opt.key"
              :value="opt.key"
            >
              {{ opt.label }}
            </option>
          </select>
        </div>
      </div>

      <!-- Quick Status Filter Chips -->
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="tab in statusTabs"
          :key="tab.key"
          type="button"
          :class="[
            'min-h-9 px-3 py-1.5 rounded-sm border font-mono text-xs uppercase font-medium transition-all',
            activeStatusFilter === tab.key
              ? 'bg-sky-600 text-white border-neutral-900 shadow-brutal-sm'
              : 'bg-white text-neutral-800 border-neutral-900 hover:bg-subtle',
          ]"
          @click="activeStatusFilter = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>
    </section>

    <!-- Error State -->
    <div
      v-if="errorMsg"
      role="alert"
      class="bg-rose-50 border border-neutral-900 rounded-md p-4 text-sm text-rose-950 flex items-start gap-2.5"
    >
      <Icon name="lucide:alert-circle" class="w-4 h-4 text-rose-800 shrink-0 mt-0.5" />
      <span>{{ errorMsg }}</span>
    </div>

    <!-- Loading Skeleton -->
    <div v-else-if="loading" class="space-y-3">
      <div
        v-for="n in 4"
        :key="n"
        class="h-24 bg-white border border-neutral-900 rounded-md animate-pulse"
      />
    </div>

    <!-- Empty Queue State -->
    <div
      v-else-if="filteredItems.length === 0"
      class="bg-white border border-neutral-900 rounded-md p-8 text-center space-y-2 shadow-brutal-sm"
    >
      <Icon name="lucide:check-circle-2" class="w-8 h-8 text-emerald-700 mx-auto" />
      <h2 class="text-base font-medium text-neutral-900">
        Tidak ada kasus pada filter ini
      </h2>
      <p class="text-sm font-light text-neutral-600 max-w-md mx-auto">
        Belum ada sesi konsultasi atau ruang curhat siswa yang sesuai dengan
        filter saat ini.
      </p>
    </div>

    <!-- Queue List -->
    <template v-else>
      <!-- Mobile & Tablet Cards (<1024px) -->
      <section class="grid grid-cols-1 gap-4 lg:hidden">
        <article
          v-for="item in filteredItems"
          :key="item.id"
          class="bg-white border border-neutral-900 rounded-md p-4 shadow-brutal-sm space-y-3"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-2.5 min-w-0">
              <span
                class="w-10 h-10 bg-subtle border border-neutral-900 rounded-sm font-mono text-xs font-bold flex items-center justify-center shrink-0"
              >
                {{ getInitials(item.student.full_name) }}
              </span>
              <div class="min-w-0">
                <h2 class="text-sm font-semibold text-neutral-900 truncate">
                  {{ item.student.full_name }}
                </h2>
                <p class="font-mono text-xs text-neutral-500 truncate">
                  {{ item.student.major || "Profil belum lengkap" }}
                  <span v-if="item.student.institution">
                    • {{ item.student.institution }}
                  </span>
                </p>
              </div>
            </div>

            <span class="font-mono text-xs text-neutral-500 shrink-0">
              {{ formatRelativeDate(item.escalated_at || item.updated_at || item.created_at) }}
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <span
              :class="[
                'px-2 py-0.5 border rounded-sm font-mono text-xs font-semibold uppercase',
                getSessionTag(item.session_type).classes,
              ]"
            >
              {{ getSessionTag(item.session_type).label }}
            </span>
            <span
              :class="[
                'px-2 py-0.5 border rounded-sm font-mono text-xs font-semibold uppercase',
                getStatusBadge(item).classes,
              ]"
            >
              {{ getStatusBadge(item).label }}
            </span>
          </div>

          <p class="text-sm font-medium text-neutral-900 leading-snug">
            {{ item.title }}
          </p>

          <!-- Isolated Provisional AI Summary Box -->
          <div class="p-3 bg-amber-50 border border-neutral-900 rounded-sm space-y-1">
            <p class="font-mono text-xs font-semibold uppercase text-amber-950">
              [SARAN SEMENTARA AI • AUDIT]
            </p>
            <p class="text-xs text-neutral-800 leading-relaxed line-clamp-3">
              {{
                item.ai_suggested_action ||
                item.ai_summary[0] ||
                "Belum ada ringkasan AI otomatis. Buka tinjauan untuk membaca transkrip penuh."
              }}
            </p>
          </div>

          <NuxtLink
            :to="`/bk/tinjauan/${item.id}`"
            :class="[
              'w-full min-h-11 px-4 py-2 border border-neutral-900 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
              item.urgency === 'high' || item.status === 'pending_bk'
                ? 'bg-sky-600 hover:bg-sky-700 text-white shadow-brutal-sm'
                : 'bg-white hover:bg-subtle text-neutral-900 shadow-brutal-sm',
            ]"
          >
            <span>Tinjau &amp; Ambil Keputusan</span>
            <Icon name="lucide:arrow-right" class="w-4 h-4 shrink-0" />
          </NuxtLink>
        </article>
      </section>

      <!-- Desktop Structured Audit Table (>=1024px) -->
      <section
        class="hidden lg:block bg-white border border-neutral-900 rounded-md shadow-brutal-sm overflow-hidden"
      >
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr
                class="bg-subtle border-b border-neutral-900 font-mono text-xs uppercase text-neutral-600"
              >
                <th class="py-3 px-4 font-semibold">Siswa &amp; Jurusan</th>
                <th class="py-3 px-4 font-semibold">Topik Percakapan</th>
                <th class="py-3 px-4 font-semibold">Saran Sementara AI (Audit)</th>
                <th class="py-3 px-4 font-semibold">Urgensi / Status</th>
                <th class="py-3 px-4 font-semibold">Waktu</th>
                <th class="py-3 px-4 font-semibold text-right">Aksi Keputusan</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-300">
              <tr
                v-for="item in filteredItems"
                :key="item.id"
                class="hover:bg-canvas transition-colors align-top"
              >
                <td class="py-4 px-4 w-56">
                  <div class="flex items-start gap-2.5">
                    <span
                      class="w-9 h-9 bg-subtle border border-neutral-900 rounded-sm font-mono text-xs font-bold flex items-center justify-center shrink-0"
                    >
                      {{ getInitials(item.student.full_name) }}
                    </span>
                    <div class="min-w-0">
                      <p class="text-sm font-semibold text-neutral-900">
                        {{ item.student.full_name }}
                      </p>
                      <p
                        v-if="item.student.username"
                        class="font-mono text-xs text-neutral-500"
                      >
                        @{{ item.student.username }}
                      </p>
                      <span
                        v-if="item.student.major"
                        class="inline-block mt-1 px-1.5 py-0.5 bg-white border border-neutral-900 rounded-sm font-mono text-xs text-neutral-800"
                      >
                        {{ item.student.major }}
                      </span>
                    </div>
                  </div>
                </td>

                <td class="py-4 px-4 max-w-xs">
                  <span
                    :class="[
                      'inline-block mb-1.5 px-2 py-0.5 border rounded-sm font-mono text-xs font-semibold uppercase',
                      getSessionTag(item.session_type).classes,
                    ]"
                  >
                    {{ getSessionTag(item.session_type).label }}
                  </span>
                  <p class="text-sm font-medium text-neutral-900 leading-snug">
                    {{ item.title }}
                  </p>
                  <p
                    v-if="item.topic_category"
                    class="font-mono text-xs text-neutral-500 uppercase mt-1"
                  >
                    Kategori: {{ item.topic_category }}
                  </p>
                </td>

                <td class="py-4 px-4 max-w-sm">
                  <div
                    class="p-2.5 bg-amber-50 border border-neutral-900 rounded-sm space-y-1"
                  >
                    <p
                      class="font-mono text-xs font-semibold uppercase text-amber-950"
                    >
                      SARAN SEMENTARA AI
                    </p>
                    <p class="text-xs text-neutral-800 leading-relaxed line-clamp-3">
                      {{
                        item.ai_suggested_action ||
                        item.ai_summary[0] ||
                        "Buka detail untuk melihat transkrip & saran awal AI."
                      }}
                    </p>
                  </div>
                </td>

                <td class="py-4 px-4 whitespace-nowrap">
                  <span
                    :class="[
                      'inline-block px-2 py-1 border rounded-sm font-mono text-xs font-semibold uppercase',
                      getStatusBadge(item).classes,
                    ]"
                  >
                    {{ getStatusBadge(item).label }}
                  </span>
                  <p
                    v-if="item.is_ai_paused"
                    class="font-mono text-xs text-sky-800 mt-1"
                  >
                    AI Dijeda
                  </p>
                </td>

                <td class="py-4 px-4 whitespace-nowrap font-mono text-xs text-neutral-500">
                  {{ formatRelativeDate(item.escalated_at || item.updated_at || item.created_at) }}
                </td>

                <td class="py-4 px-4 text-right whitespace-nowrap">
                  <NuxtLink
                    :to="`/bk/tinjauan/${item.id}`"
                    :class="[
                      'inline-flex items-center justify-center gap-1.5 min-h-10 px-3.5 py-2 border border-neutral-900 rounded-md text-xs font-semibold transition-all active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
                      item.urgency === 'high' || item.status === 'pending_bk'
                        ? 'bg-sky-600 hover:bg-sky-700 text-white shadow-brutal-sm'
                        : 'bg-white hover:bg-subtle text-neutral-900 shadow-brutal-sm',
                    ]"
                  >
                    <span>Tinjau Kasus</span>
                    <Icon name="lucide:arrow-right" class="w-3.5 h-3.5 shrink-0" />
                  </NuxtLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>
