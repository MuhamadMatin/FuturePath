<script setup lang="ts">
interface StudentDirectoryMetrics {
  totalStudents: number;
  highUrgency: number;
  pendingBk: number;
  completedInterview: number;
}

interface StudentDirectoryItem {
  id: string;
  full_name: string;
  username: string | null;
  created_at: string;
  major: string | null;
  institution: string | null;
  institution_type: string | null;
  skills: string[];
  consultation_count: number;
  pending_bk_count: number;
  has_high_urgency: boolean;
  latest_consultation_id: string | null;
  latest_consultation_status: string | null;
  latest_consultation_title: string | null;
  latest_activity_at: string;
  interview_count: number;
  latest_interview_score: number | null;
}

interface StudentDirectoryResponse {
  metrics: StudentDirectoryMetrics;
  students: StudentDirectoryItem[];
}

definePageMeta({
  layout: "bk",
  middleware: ["role"],
  allowedRoles: ["teacher", "head_teacher", "admin", "super_admin"],
});

useSeoMeta({
  title: "Direktori Siswa Binaan - Portal Guru BK | FuturePath",
  description:
    "Pantau profil jurusan, keahlian, hasil simulasi wawancara, dan riwayat konseling siswa binaan.",
  robots: "noindex, nofollow",
});

const { authFetch } = useAuthFetch();

const loading = ref(true);
const errorMsg = ref<string | null>(null);
const searchQuery = ref("");
const activeFilter = ref("all");

const metrics = ref<StudentDirectoryMetrics>({
  totalStudents: 0,
  highUrgency: 0,
  pendingBk: 0,
  completedInterview: 0,
});
const students = ref<StudentDirectoryItem[]>([]);

const filterOptions = [
  { key: "all", label: "Semua Siswa" },
  { key: "high_urgency", label: "Prioritas Tinggi" },
  { key: "pending_bk", label: "Menunggu BK" },
  { key: "has_interview", label: "Sudah Wawancara" },
];

const filteredStudents = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();

  return students.value.filter((s) => {
    if (activeFilter.value === "high_urgency" && !s.has_high_urgency) {
      return false;
    }
    if (activeFilter.value === "pending_bk" && s.pending_bk_count === 0) {
      return false;
    }
    if (activeFilter.value === "has_interview" && s.interview_count === 0) {
      return false;
    }

    if (q) {
      const hay = [
        s.full_name,
        s.username || "",
        s.major || "",
        s.institution || "",
        ...s.skills,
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

function getStudentStatusBadge(s: StudentDirectoryItem): {
  label: string;
  classes: string;
} {
  if (s.has_high_urgency) {
    return {
      label: "PRIORITAS TINGGI",
      classes: "bg-rose-100 text-rose-900 border-neutral-900",
    };
  }
  if (s.pending_bk_count > 0) {
    return {
      label: `${s.pending_bk_count} MENUNGGU BK`,
      classes: "bg-amber-100 text-amber-950 border-neutral-900",
    };
  }
  if (s.latest_consultation_status === "bk_takeover") {
    return {
      label: "SEDANG DIDAMPINGI",
      classes: "bg-sky-100 text-sky-900 border-neutral-900",
    };
  }
  if (s.latest_consultation_status === "verified_bk") {
    return {
      label: "DIVERIFIKASI BK",
      classes: "bg-emerald-100 text-emerald-950 border-neutral-900",
    };
  }
  return {
    label: s.consultation_count > 0 ? "AKTIF EKSPLORASI" : "BELUM KONSULTASI",
    classes: "bg-subtle text-neutral-700 border-neutral-400",
  };
}

function getScoreBadgeClasses(score: number): string {
  if (score >= 80) return "bg-emerald-100 text-emerald-950 border-neutral-900";
  if (score >= 60) return "bg-amber-100 text-amber-950 border-neutral-900";
  return "bg-rose-100 text-rose-900 border-neutral-900";
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

async function fetchStudents() {
  loading.value = true;
  errorMsg.value = null;
  try {
    const data = await authFetch<StudentDirectoryResponse>("/api/bk/students");
    metrics.value = data.metrics;
    students.value = data.students || [];
  } catch (err: unknown) {
    console.error("[BK Students] Failed to load:", err);
    errorMsg.value =
      "Gagal memuat direktori siswa binaan. Pastikan migrasi 005 & 006 sudah dijalankan.";
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void fetchStudents();
});
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <section
      class="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-900 pb-5"
    >
      <div class="space-y-1.5">
        <p class="font-mono text-xs uppercase tracking-wider text-neutral-500">
          02 / DATA SISWA • DIREKTORI BINAAN
        </p>
        <h1
          class="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900"
        >
          Direktori Siswa Binaan &amp; Pemetaan Kesiapan
        </h1>
        <p class="text-sm font-light text-neutral-600 max-w-2xl leading-relaxed">
          Pantau latar belakang jurusan, keahlian, skor simulasi wawancara, serta
          status pendampingan konseling tiap siswa secara terpusat.
        </p>
      </div>

      <button
        type="button"
        :disabled="loading"
        class="self-start md:self-auto inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 bg-white hover:bg-subtle text-neutral-900 font-mono text-xs font-semibold uppercase border border-neutral-900 rounded-md shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50"
        @click="fetchStudents"
      >
        <Icon
          name="lucide:refresh-cw"
          :class="['w-4 h-4 shrink-0', loading ? 'animate-spin' : '']"
        />
        <span>Perbarui Data</span>
      </button>
    </section>

    <!-- 4-Column Metric Strip -->
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
      <article
        class="bg-white border border-neutral-900 rounded-md p-4 shadow-brutal-sm space-y-1.5"
      >
        <span class="font-mono text-xs uppercase text-neutral-500">
          Total Siswa Binaan
        </span>
        <p class="font-mono text-2xl md:text-3xl font-semibold text-neutral-900">
          {{ metrics.totalStudents }}
        </p>
        <p class="text-xs text-neutral-600">Akun siswa aktif terdaftar</p>
      </article>

      <article
        class="bg-white border border-neutral-900 rounded-md p-4 shadow-brutal-sm space-y-1.5"
      >
        <span class="font-mono text-xs uppercase text-amber-900 font-semibold">
          Menunggu Tinjauan
        </span>
        <p class="font-mono text-2xl md:text-3xl font-semibold text-neutral-900">
          {{ metrics.pendingBk }}
        </p>
        <p class="text-xs text-amber-900">Siswa perlu validasi BK</p>
      </article>

      <article
        class="bg-rose-50 border border-neutral-900 rounded-md p-4 shadow-brutal-sm space-y-1.5"
      >
        <span class="font-mono text-xs uppercase text-rose-900 font-semibold">
          Prioritas Tinggi
        </span>
        <p class="font-mono text-2xl md:text-3xl font-semibold text-rose-900">
          {{ metrics.highUrgency }}
        </p>
        <p class="text-xs text-rose-900">Butuh pendampingan cepat</p>
      </article>

      <article
        class="bg-white border border-neutral-900 rounded-md p-4 shadow-brutal-sm space-y-1.5"
      >
        <span class="font-mono text-xs uppercase text-emerald-900 font-semibold">
          Latihan Wawancara
        </span>
        <p class="font-mono text-2xl md:text-3xl font-semibold text-neutral-900">
          {{ metrics.completedInterview }}
        </p>
        <p class="text-xs text-emerald-900">Sudah memiliki skor evaluasi</p>
      </article>
    </section>

    <!-- Search & Quick Filters -->
    <section
      class="bg-white border border-neutral-900 rounded-md p-4 space-y-3 shadow-brutal-sm"
    >
      <div class="relative flex items-center">
        <Icon
          name="lucide:search"
          class="w-4 h-4 text-neutral-500 absolute left-3.5 pointer-events-none"
        />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari nama siswa, username, jurusan, sekolah, atau keahlian..."
          class="w-full min-h-11 pl-10 pr-3.5 py-2 bg-canvas border border-neutral-900 rounded-md text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-sky-600"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="opt in filterOptions"
          :key="opt.key"
          type="button"
          :class="[
            'min-h-9 px-3 py-1.5 rounded-sm border font-mono text-xs uppercase font-medium transition-all',
            activeFilter === opt.key
              ? 'bg-sky-600 text-white border-neutral-900 shadow-brutal-sm'
              : 'bg-white text-neutral-800 border-neutral-900 hover:bg-subtle',
          ]"
          @click="activeFilter = opt.key"
        >
          {{ opt.label }}
        </button>
      </div>
    </section>

    <!-- Error -->
    <div
      v-if="errorMsg"
      role="alert"
      class="bg-rose-50 border border-neutral-900 rounded-md p-4 text-sm text-rose-950 flex items-start gap-2.5"
    >
      <Icon name="lucide:alert-circle" class="w-4 h-4 text-rose-800 shrink-0 mt-0.5" />
      <span>{{ errorMsg }}</span>
    </div>

    <!-- Loading -->
    <div v-else-if="loading" class="space-y-3">
      <div
        v-for="n in 4"
        :key="n"
        class="h-24 bg-white border border-neutral-900 rounded-md animate-pulse"
      />
    </div>

    <!-- Empty -->
    <div
      v-else-if="filteredStudents.length === 0"
      class="bg-white border border-neutral-900 rounded-md p-8 text-center space-y-2 shadow-brutal-sm"
    >
      <Icon name="lucide:users" class="w-8 h-8 text-neutral-500 mx-auto" />
      <h2 class="text-base font-medium text-neutral-900">
        Siswa tidak ditemukan
      </h2>
      <p class="text-sm font-light text-neutral-600">
        Coba ubah kata kunci pencarian atau pilih filter lain.
      </p>
    </div>

    <!-- Directory Results -->
    <template v-else>
      <!-- Mobile & Tablet Cards -->
      <section class="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
        <article
          v-for="student in filteredStudents"
          :key="student.id"
          class="bg-white border border-neutral-900 rounded-md p-4 shadow-brutal-sm space-y-3"
        >
          <div class="flex items-start justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <span
                class="w-10 h-10 bg-subtle border border-neutral-900 rounded-sm font-mono text-xs font-bold flex items-center justify-center shrink-0"
              >
                {{ getInitials(student.full_name) }}
              </span>
              <div class="min-w-0">
                <h2 class="text-sm font-semibold text-neutral-900 truncate">
                  {{ student.full_name }}
                </h2>
                <p class="font-mono text-xs text-neutral-500 truncate">
                  {{ student.major || "Jurusan belum diisi" }}
                </p>
              </div>
            </div>

            <span
              :class="[
                'px-2 py-0.5 border rounded-sm font-mono text-xs font-semibold uppercase shrink-0',
                getStudentStatusBadge(student).classes,
              ]"
            >
              {{ getStudentStatusBadge(student).label }}
            </span>
          </div>

          <p v-if="student.institution" class="text-xs text-neutral-600">
            Institusi: <strong class="text-neutral-900">{{ student.institution }}</strong>
          </p>

          <div v-if="student.skills.length > 0" class="flex flex-wrap gap-1.5">
            <span
              v-for="skill in student.skills.slice(0, 4)"
              :key="skill"
              class="px-2 py-0.5 bg-canvas border border-neutral-900 rounded-sm font-mono text-xs text-neutral-800"
            >
              {{ skill }}
            </span>
          </div>

          <div
            class="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-300 font-mono text-xs"
          >
            <div>
              <span class="text-neutral-500 block">KONSULTASI</span>
              <strong class="text-neutral-900">{{ student.consultation_count }} Sesi</strong>
            </div>
            <div>
              <span class="text-neutral-500 block">SKOR WAWANCARA</span>
              <strong class="text-neutral-900">
                {{
                  student.latest_interview_score !== null
                    ? `${student.latest_interview_score} / 100`
                    : "Belum ada"
                }}
              </strong>
            </div>
          </div>

          <NuxtLink
            v-if="student.latest_consultation_id"
            :to="`/bk/tinjauan/${student.latest_consultation_id}`"
            class="w-full min-h-11 px-3 py-2 bg-sky-600 hover:bg-sky-700 text-white border border-neutral-900 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-brutal-sm"
          >
            <span>Buka Sesi Terakhir</span>
            <Icon name="lucide:arrow-right" class="w-4 h-4 shrink-0" />
          </NuxtLink>
        </article>
      </section>

      <!-- Desktop Structured Table -->
      <section
        class="hidden lg:block bg-white border border-neutral-900 rounded-md shadow-brutal-sm overflow-hidden"
      >
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr
                class="bg-subtle border-b border-neutral-900 font-mono text-xs uppercase text-neutral-600"
              >
                <th class="py-3 px-4 font-semibold">01 / Siswa</th>
                <th class="py-3 px-4 font-semibold">02 / Jurusan &amp; Keahlian</th>
                <th class="py-3 px-4 font-semibold">03 / Status BK</th>
                <th class="py-3 px-4 font-semibold">04 / Kesiapan Wawancara</th>
                <th class="py-3 px-4 font-semibold">05 / Aktivitas Terakhir</th>
                <th class="py-3 px-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-300">
              <tr
                v-for="student in filteredStudents"
                :key="student.id"
                class="hover:bg-canvas transition-colors align-top"
              >
                <td class="py-4 px-4 w-56">
                  <div class="flex items-start gap-2.5">
                    <span
                      class="w-9 h-9 bg-subtle border border-neutral-900 rounded-sm font-mono text-xs font-bold flex items-center justify-center shrink-0"
                    >
                      {{ getInitials(student.full_name) }}
                    </span>
                    <div class="min-w-0">
                      <p class="text-sm font-semibold text-neutral-900">
                        {{ student.full_name }}
                      </p>
                      <p
                        v-if="student.username"
                        class="font-mono text-xs text-neutral-500"
                      >
                        @{{ student.username }}
                      </p>
                    </div>
                  </div>
                </td>

                <td class="py-4 px-4 max-w-xs space-y-1.5">
                  <p class="text-sm font-medium text-neutral-900">
                    {{ student.major || "Jurusan belum dilengkapi" }}
                  </p>
                  <p v-if="student.institution" class="text-xs text-neutral-600">
                    {{ student.institution }}
                  </p>
                  <div
                    v-if="student.skills.length > 0"
                    class="flex flex-wrap gap-1 pt-0.5"
                  >
                    <span
                      v-for="skill in student.skills.slice(0, 4)"
                      :key="skill"
                      class="px-1.5 py-0.5 bg-white border border-neutral-900 rounded-sm font-mono text-xs text-neutral-800"
                    >
                      {{ skill }}
                    </span>
                  </div>
                </td>

                <td class="py-4 px-4 whitespace-nowrap">
                  <span
                    :class="[
                      'inline-block px-2 py-1 border rounded-sm font-mono text-xs font-semibold uppercase',
                      getStudentStatusBadge(student).classes,
                    ]"
                  >
                    {{ getStudentStatusBadge(student).label }}
                  </span>
                  <p class="font-mono text-xs text-neutral-500 mt-1">
                    {{ student.consultation_count }} sesi konseling
                  </p>
                </td>

                <td class="py-4 px-4 whitespace-nowrap">
                  <span
                    v-if="student.latest_interview_score !== null"
                    :class="[
                      'inline-block px-2 py-1 border rounded-sm font-mono text-xs font-semibold',
                      getScoreBadgeClasses(student.latest_interview_score),
                    ]"
                  >
                    Skor {{ student.latest_interview_score }} / 100
                  </span>
                  <span v-else class="font-mono text-xs text-neutral-500">
                    Belum simulasi
                  </span>
                  <p class="font-mono text-xs text-neutral-500 mt-1">
                    {{ student.interview_count }} latihan selesai
                  </p>
                </td>

                <td class="py-4 px-4 max-w-xs">
                  <p class="font-mono text-xs text-neutral-500">
                    {{ formatDate(student.latest_activity_at) }}
                  </p>
                  <p
                    v-if="student.latest_consultation_title"
                    class="text-xs text-neutral-800 mt-1 line-clamp-2"
                  >
                    {{ student.latest_consultation_title }}
                  </p>
                </td>

                <td class="py-4 px-4 text-right whitespace-nowrap">
                  <NuxtLink
                    v-if="student.latest_consultation_id"
                    :to="`/bk/tinjauan/${student.latest_consultation_id}`"
                    class="inline-flex items-center gap-1.5 min-h-10 px-3 py-2 bg-sky-600 hover:bg-sky-700 text-white border border-neutral-900 rounded-md text-xs font-semibold shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                  >
                    <span>Tinjau Sesi</span>
                    <Icon name="lucide:arrow-right" class="w-3.5 h-3.5" />
                  </NuxtLink>
                  <span v-else class="font-mono text-xs text-neutral-400">
                    —
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>
