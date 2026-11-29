<script setup lang="ts">
interface QuickActionItem {
  index: string;
  to: string;
  tag: string;
  title: string;
  description: string;
  cta: string;
  icon: string;
  primary?: boolean;
}

definePageMeta({ layout: "dashboard", middleware: ["role"] });

useSeoMeta({
  title: "Dashboard - Pantau Perkembangan Karirmu | FuturePath",
  description:
    "Lihat ringkasan aktivitas, hasil konsultasi karir AI, dan perkembangan simulasi wawancara kerjamu di dashboard FuturePath. Pantau progressmu setiap hari.",
  ogTitle: "Dashboard FuturePath - Pantau Perkembangan Karirmu",
  ogDescription:
    "Cek ringkasan konsultasi, skor simulasi interview, dan tips karir harian di dashboard pribadimu.",
  ogUrl: "/dashboard",
  robots: "noindex, nofollow",
});

const { userName } = useGetUsername();
const { educations, skills, fetchProfile } = useProfile();
const {
  totalConsultations,
  totalInterviews,
  latestScore,
  recentActivity,
  careerProgress,
  educationProgress,
  loading: statsLoading,
  fetchStats,
} = useStats();

onMounted(() => {
  fetchStats();
  if (educations.value.length === 0 && skills.value.length === 0) {
    fetchProfile();
  }
});

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return `Selamat Pagi, ${userName.value}`;
  if (hour < 17) return `Selamat Siang, ${userName.value}`;
  return `Selamat Malam, ${userName.value}`;
});

const studentContextBadge = computed(() => {
  const latestEdu = educations.value[0];
  if (latestEdu?.major && latestEdu?.institution?.name) {
    return `${latestEdu.major} • ${latestEdu.institution.name}`;
  }
  if (latestEdu?.major) {
    return `SISWA • ${latestEdu.major}`;
  }
  return "SISWA AKTIF";
});

const latestScoreBadge = computed(() => {
  if (latestScore.value === null) return null;
  if (latestScore.value >= 80) {
    return {
      label: "BAIK",
      classes: "bg-emerald-50 text-emerald-900 border-neutral-900",
    };
  }
  if (latestScore.value >= 60) {
    return {
      label: "CUKUP",
      classes: "bg-amber-50 text-amber-900 border-neutral-900",
    };
  }
  return {
    label: "LATIHAN",
    classes: "bg-rose-50 text-rose-900 border-neutral-900",
  };
});

const careerSegments = computed(() =>
  Math.round(Math.min(100, Math.max(0, careerProgress.value)) / 10),
);
const educationSegments = computed(() =>
  Math.round(Math.min(100, Math.max(0, educationProgress.value)) / 10),
);

const isProfileIncomplete = computed(
  () => skills.value.length === 0 || educations.value.length === 0,
);

const quickActions: QuickActionItem[] = [
  {
    index: "MODUL 01 • CURHAT",
    to: "/curhat",
    tag: "RUANG AMAN",
    title: "Ruang Curhat AI + BK",
    description:
      "Ceritakan tekanan akademik atau kebingungan masa depan dengan respons empatik sementara AI dan eskalasi 1-klik ke Guru BK.",
    cta: "Buka Ruang Curhat",
    icon: "lucide:heart-handshake",
    primary: true,
  },
  {
    index: "MODUL 02 • KARIR",
    to: "/career/consultant",
    tag: "AI + BK",
    title: "Konsultasi Karir AI",
    description:
      "Diskusikan arah karir setelah lulus, prospek kerja sesuai jurusan, serta strategi menyusun CV dan portofolio.",
    cta: "Mulai Konsultasi Karir",
    icon: "lucide:briefcase",
  },
  {
    index: "MODUL 03 • PENDIDIKAN",
    to: "/education/consultant",
    tag: "STUDI LANJUT",
    title: "Konsultasi Pendidikan",
    description:
      "Bandingkan opsi kuliah D3/D4/S1, kursus vokasi, jalur SNBP/SNBT, atau langsung bekerja secara objektif.",
    cta: "Mulai Diskusi Studi",
    icon: "lucide:graduation-cap",
  },
  {
    index: "MODUL 04 • WAWANCARA",
    to: "/career/interview",
    tag: "METODE STAR",
    title: "Simulasi Wawancara Kerja",
    description:
      "Latihan menjawab pertanyaan HRD dan teknis sesuai posisi target lengkap dengan skor dan evaluasi AI.",
    cta: "Mulai Wawancara Kerja",
    icon: "lucide:mic",
  },
];

const tips = [
  "Saat wawancara, ceritakan pengalaman proyek nyata yang pernah kamu kerjakan dengan struktur STAR, bukan hanya teori.",
  "Lengkapi daftar keahlian (hard skill & soft skill) di halaman Profil Saya agar rekomendasi AI lebih akurat.",
  "Latih perkenalan diri yang ringkas dalam 30 detik yang menonjolkan jurusan, proyek, dan target karirmu.",
  "Catat hasil konsultasi AI dan diskusikan keputusan akhir pemilihan jurusan atau kerja bersama Guru BK di sekolah.",
  "Siapkan portofolio atau contoh karya terbaikmu sebelum mengikuti seleksi magang maupun beasiswa.",
];

const dailyTip = computed(() => tips[new Date().getDate() % tips.length]);

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTwoDigits(value: number): string {
  return String(value).padStart(2, "0");
}
</script>

<template>
  <div class="space-y-6 md:space-y-8">
    <!-- Greeting Header -->
    <section class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h1
          class="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900 leading-snug"
        >
          {{ greeting }}
        </h1>
        <span
          class="inline-flex items-center px-2.5 py-1 bg-subtle text-neutral-900 border border-neutral-900 rounded-sm font-mono text-xs uppercase tracking-wider"
        >
          [{{ studentContextBadge }}]
        </span>
      </div>
      <p
        class="text-sm md:text-base font-light text-neutral-600 max-w-2xl leading-relaxed"
      >
        Pantau progres persiapan karir, lanjutkan sesi konsultasi, dan latih
        kemampuan wawancaramu bersama pendampingan Guru BK.
      </p>
    </section>

    <!-- Horizontal Metric Strip -->
    <section
      aria-label="Ringkasan statistik siswa"
      class="grid grid-cols-1 md:grid-cols-3 bg-white border border-neutral-900 rounded-md divide-y md:divide-y-0 md:divide-x divide-neutral-900"
    >
      <!-- Metric 1 -->
      <div
        class="p-4 md:p-5 flex items-center justify-between md:flex-col md:items-stretch md:justify-between gap-2"
      >
        <div class="flex items-center justify-between gap-2">
          <span
            class="font-mono text-xs uppercase tracking-wider text-neutral-500"
          >
            Sesi Konsultasi
          </span>
          <Icon
            name="lucide:message-square"
            class="w-4 h-4 text-neutral-500 hidden md:block"
          />
        </div>
        <div class="md:mt-2">
          <div
            v-if="statsLoading"
            class="h-8 w-12 bg-subtle rounded-sm animate-pulse"
          />
          <p
            v-else
            class="font-mono text-2xl md:text-3xl font-medium text-neutral-900"
          >
            {{ formatTwoDigits(totalConsultations) }}
          </p>
        </div>
      </div>

      <!-- Metric 2 -->
      <div
        class="p-4 md:p-5 flex items-center justify-between md:flex-col md:items-stretch md:justify-between gap-2"
      >
        <div class="flex items-center justify-between gap-2">
          <span
            class="font-mono text-xs uppercase tracking-wider text-neutral-500"
          >
            Wawancara Selesai
          </span>
          <Icon
            name="lucide:mic"
            class="w-4 h-4 text-neutral-500 hidden md:block"
          />
        </div>
        <div class="md:mt-2">
          <div
            v-if="statsLoading"
            class="h-8 w-12 bg-subtle rounded-sm animate-pulse"
          />
          <p
            v-else
            class="font-mono text-2xl md:text-3xl font-medium text-neutral-900"
          >
            {{ formatTwoDigits(totalInterviews) }}
          </p>
        </div>
      </div>

      <!-- Metric 3 -->
      <div
        class="p-4 md:p-5 flex items-center justify-between md:flex-col md:items-stretch md:justify-between gap-2"
      >
        <div class="flex items-center justify-between gap-2">
          <span
            class="font-mono text-xs uppercase tracking-wider text-neutral-500"
          >
            Skor Terakhir
          </span>
          <span
            v-if="latestScoreBadge"
            :class="[
              'hidden md:inline-flex px-2 py-0.5 border rounded-sm font-mono text-xs font-medium uppercase',
              latestScoreBadge.classes,
            ]"
          >
            {{ latestScoreBadge.label }}
          </span>
        </div>
        <div class="flex items-baseline gap-2 md:mt-2">
          <div
            v-if="statsLoading"
            class="h-8 w-16 bg-subtle rounded-sm animate-pulse"
          />
          <template v-else>
            <p
              class="font-mono text-2xl md:text-3xl font-medium text-neutral-900"
            >
              {{ latestScore !== null ? latestScore : "--" }}
              <span
                v-if="latestScore !== null"
                class="text-sm font-normal text-neutral-500"
                >/ 100</span
              >
            </p>
            <span
              v-if="latestScoreBadge"
              :class="[
                'md:hidden inline-flex px-2 py-0.5 border rounded-sm font-mono text-xs font-medium uppercase',
                latestScoreBadge.classes,
              ]"
            >
              {{ latestScoreBadge.label }}
            </span>
          </template>
        </div>
      </div>
    </section>

    <!-- Progress Latihan Modular Strip -->
    <section class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
      <div
        class="p-4 md:p-5 bg-white border border-neutral-900 rounded-md space-y-3"
      >
        <div class="flex items-center justify-between gap-2">
          <span
            class="font-mono text-xs uppercase tracking-wider text-neutral-900 font-medium"
          >
            Progress Simulasi Karir
          </span>
          <span class="font-mono text-xs font-medium text-sky-700">
            {{ careerProgress }}%
          </span>
        </div>
        <div class="flex gap-1 w-full">
          <div
            v-for="seg in 10"
            :key="seg"
            :class="[
              'flex-1 h-2.5 rounded-sm border border-neutral-900',
              seg <= careerSegments ? 'bg-sky-600' : 'bg-subtle',
            ]"
          />
        </div>
        <p class="text-xs font-light text-neutral-600">
          {{
            careerProgress >= 100
              ? "Target 10 sesi latihan karir tercapai."
              : "Terus latih jawaban wawancara kerjamu agar semakin siap."
          }}
        </p>
      </div>

      <div
        class="p-4 md:p-5 bg-white border border-neutral-900 rounded-md space-y-3"
      >
        <div class="flex items-center justify-between gap-2">
          <span
            class="font-mono text-xs uppercase tracking-wider text-neutral-900 font-medium"
          >
            Progress Simulasi Beasiswa
          </span>
          <span class="font-mono text-xs font-medium text-sky-700">
            {{ educationProgress }}%
          </span>
        </div>
        <div class="flex gap-1 w-full">
          <div
            v-for="seg in 10"
            :key="seg"
            :class="[
              'flex-1 h-2.5 rounded-sm border border-neutral-900',
              seg <= educationSegments ? 'bg-sky-600' : 'bg-subtle',
            ]"
          />
        </div>
        <p class="text-xs font-light text-neutral-600">
          {{
            educationProgress >= 100
              ? "Target 10 sesi latihan beasiswa tercapai."
              : "Latih narasi motivasi dan rencana studimu secara rutin."
          }}
        </p>
      </div>
    </section>

    <!-- Section MULAI CEPAT -->
    <section>
      <div
        class="flex items-center justify-between border-b border-neutral-900 pb-2 mb-4"
      >
        <span
          class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
        >
          Mulai Cepat
        </span>
        <span class="font-mono text-xs text-neutral-500 uppercase">
          4 Layanan Siswa
        </span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
        <article
          v-for="action in quickActions"
          :key="action.to"
          class="bg-white border border-neutral-900 rounded-md p-4 md:p-5 flex flex-col justify-between gap-5 hover:shadow-brutal transition-shadow duration-150"
        >
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2">
              <span
                :class="[
                  'inline-flex items-center px-2 py-0.5 border border-neutral-900 rounded-sm font-mono text-xs font-medium uppercase',
                  action.primary
                    ? 'bg-sky-100 text-sky-700'
                    : 'bg-subtle text-neutral-700',
                ]"
              >
                {{ action.index }}
              </span>
              <Icon
                :name="action.icon"
                class="w-5 h-5 text-neutral-900 shrink-0"
              />
            </div>

            <div class="space-y-1.5">
              <h2 class="text-base md:text-lg font-medium text-neutral-900">
                {{ action.title }}
              </h2>
              <p class="text-sm font-light text-neutral-600 leading-relaxed">
                {{ action.description }}
              </p>
            </div>
          </div>

          <div
            class="pt-3 border-t border-neutral-300 flex items-center justify-between gap-3"
          >
            <span class="font-mono text-xs text-neutral-500 uppercase">
              {{ action.tag }}
            </span>

            <NuxtLink
              :to="action.to"
              :class="[
                'inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 text-sm border border-neutral-900 rounded-md transition-all duration-100',
                action.primary
                  ? 'bg-sky-600 text-white font-medium shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none'
                  : 'bg-white text-neutral-900 font-normal hover:bg-neutral-100 active:translate-x-0.5 active:translate-y-0.5',
              ]"
            >
              <span>{{ action.cta }}</span>
              <Icon name="lucide:arrow-right" class="w-4 h-4" />
            </NuxtLink>
          </div>
        </article>
      </div>
    </section>

    <!-- Section AKTIVITAS TERBARU -->
    <section v-if="recentActivity.length > 0">
      <div
        class="flex items-center justify-between border-b border-neutral-900 pb-2 mb-4"
      >
        <span
          class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
        >
          Aktivitas Terbaru
        </span>
        <NuxtLink
          to="/career/consultant/history"
          class="font-mono text-xs text-sky-700 hover:underline uppercase"
        >
          Lihat Semua →
        </NuxtLink>
      </div>

      <div
        class="bg-white border border-neutral-900 rounded-md divide-y divide-neutral-300"
      >
        <div
          v-for="(activity, index) in recentActivity"
          :key="index"
          class="p-4 flex items-center justify-between gap-3"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div
              :class="[
                'w-9 h-9 rounded-sm border border-neutral-900 flex items-center justify-center shrink-0',
                activity.type === 'consultation'
                  ? 'bg-sky-100 text-sky-700'
                  : 'bg-subtle text-neutral-900',
              ]"
            >
              <Icon
                :name="
                  activity.type === 'consultation'
                    ? 'lucide:message-square'
                    : 'lucide:mic'
                "
                class="w-4 h-4"
              />
            </div>
            <div class="min-w-0">
              <p class="text-sm font-medium text-neutral-900 truncate">
                {{ activity.title }}
              </p>
              <p class="font-mono text-xs text-neutral-500">
                {{ formatDate(activity.date) }}
              </p>
            </div>
          </div>

          <span
            v-if="activity.score != null"
            :class="[
              'shrink-0 px-2.5 py-1 rounded-sm border border-neutral-900 font-mono text-xs font-medium',
              activity.score >= 80
                ? 'bg-emerald-50 text-emerald-900'
                : activity.score >= 60
                  ? 'bg-amber-50 text-amber-900'
                  : 'bg-rose-50 text-rose-900',
            ]"
          >
            {{ activity.score }} / 100
          </span>
          <span
            v-else
            class="shrink-0 px-2.5 py-1 rounded-sm border border-neutral-900 bg-subtle text-neutral-900 font-mono text-xs uppercase"
          >
            CHAT AI
          </span>
        </div>
      </div>
    </section>

    <!-- Section TIPS HARI INI -->
    <section>
      <div
        class="flex items-center justify-between border-b border-neutral-900 pb-2 mb-4"
      >
        <span
          class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
        >
          {{ recentActivity.length > 0 ? "Tips Hari Ini" : "Tips Hari Ini" }}
        </span>
        <span class="font-mono text-xs text-neutral-500 uppercase">
          Panduan Harian
        </span>
      </div>

      <div
        class="bg-white border border-neutral-900 rounded-md p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div class="flex items-start gap-3 max-w-3xl">
          <div
            class="w-9 h-9 rounded-sm bg-subtle border border-neutral-900 flex items-center justify-center shrink-0"
          >
            <Icon name="lucide:lightbulb" class="w-4 h-4 text-neutral-900" />
          </div>
          <div class="space-y-1">
            <span
              class="font-mono text-xs font-medium uppercase text-neutral-500"
            >
              [TIPS HARIAN]
            </span>
            <p class="text-sm font-normal text-neutral-900 leading-relaxed">
              {{ dailyTip }}
            </p>
          </div>
        </div>

        <NuxtLink
          to="/dashboard/profile"
          class="inline-flex items-center gap-1.5 min-h-11 px-3 font-mono text-xs font-medium text-sky-700 hover:underline uppercase shrink-0"
        >
          <span>Perbarui Profil</span>
          <Icon name="lucide:arrow-right" class="w-3.5 h-3.5" />
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
