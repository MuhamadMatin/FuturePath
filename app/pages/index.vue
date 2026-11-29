<script setup lang="ts">
interface LandingMetricItem {
  label: string;
  value: string;
  caption: string;
  accent?: boolean;
  highlight?: boolean;
}

interface ServicePillarItem {
  tag: string;
  title: string;
  description: string;
  icon: string;
  iconBoxClass: string;
  iconClass: string;
  bullets: string[];
}

interface WorkflowStepItem {
  tag: string;
  title: string;
  description: string;
  output: string;
  icon: string;
  tagClass: string;
  iconClass: string;
  outputClass: string;
  cellBgClass: string;
}

definePageMeta({
  layout: "default",
});

useSeoMeta({
  title: "FuturePath - Temukan Arah Karir & Kuliah yang Pas Buat Anak SMA/SMK",
  description:
    "Platform bimbingan karir berbasis AI gratis untuk siswa SMA dan SMK Indonesia. Konsultasi karir, simulasi wawancara kerja, tes minat bakat, dan panduan jurusan kuliah — semua dipersonalisasi untukmu.",
  ogTitle:
    "FuturePath - Temukan Arah Karir & Kuliah yang Pas Buat Anak SMA/SMK",
  ogDescription:
    "Platform bimbingan karir berbasis AI gratis untuk siswa SMA dan SMK Indonesia. Konsultasi karir, simulasi wawancara kerja, tes minat bakat, dan panduan jurusan kuliah.",
  ogUrl: "/",
  ogType: "website",
  twitterTitle: "FuturePath - Bimbingan Karir AI untuk SMA & SMK",
  twitterDescription:
    "Konsultasi karir gratis, simulasi interview, dan panduan jurusan kuliah untuk siswa SMA/SMK Indonesia.",
});

const user = useSupabaseUser();
const { resolveHomeRoute } = useUserRole();
if (user.value) {
  const homeRoute = await resolveHomeRoute();
  await navigateTo(homeRoute);
}

const metrics: LandingMetricItem[] = [
  {
    label: "JANGKAUAN KONSELING",
    value: "18.400+",
    caption: "Siswa terbimbing di seluruh Indonesia",
  },
  {
    label: "KONSELOR MITRA",
    value: "1.250+",
    caption: "Guru BK aktif pendampingan sekolah",
  },
  {
    label: "TINGKAT KESELARASAN",
    value: "94,2%",
    caption: "Kesiapan lulusan vokasi & studi lanjut",
    accent: true,
  },
  {
    label: "Keputusan",
    value: "Tetap Manusia",
    caption: "Keputusan akhir ada tangan Guru BK, AI hanya pembantu",
    highlight: true,
  },
];

const servicePillars: ServicePillarItem[] = [
  {
    tag: "01",
    title: "Konsultasi Karir AI + Pendampingan BK",
    description:
      "Ruang aman mendiskusikan prospek kerja lulusan SMA/SMK, persiapan CV & portofolio, serta kebimbangan masa depan tanpa rasa dihakimi.",
    icon: "lucide:briefcase",
    iconBoxClass: "bg-sky-100",
    iconClass: "text-sky-700",
    bullets: [
      "Pemetaan jalur vokasi & dunia kerja",
      "Validasi dan eskalasi langsung ke Guru BK",
    ],
  },
  {
    tag: "02",
    title: "Konsultasi Pendidikan & Studi Lanjut",
    description:
      "Eksplorasi perbandingan jurusan vokasi D3/D4 & S1, kalibrasi jalur SNBP/SNBT, serta peluang pembiayaan KIP-Kuliah secara realistis.",
    icon: "lucide:graduation-cap",
    iconBoxClass: "bg-amber-100",
    iconClass: "text-amber-900",
    bullets: [
      "Perbandingan D3/D4 Vokasi vs S1",
      "Panduan strategi SNBP, SNBT, & beasiswa",
    ],
  },
  {
    tag: "03",
    title: "Simulasi Wawancara Kerja & Beasiswa",
    description:
      "Latihan tanya jawab realistis berbasis metode STAR (Situation, Task, Action, Result) dengan evaluasi skor dan saran perbaikan instan.",
    icon: "lucide:mic",
    iconBoxClass: "bg-emerald-100",
    iconClass: "text-emerald-900",
    bullets: [
      "Umpan balik struktur jawaban metode STAR",
      "Skenario wawancara kerja & seleksi beasiswa",
    ],
  },
];

const workflowSteps: WorkflowStepItem[] = [
  {
    tag: "01",
    title: "Isi Profil & Ceritakan Dilema",
    description:
      "Siswa melengkapi profil keahlian, jurusan sekolah, serta mencurahkan kebingungan karir atau studi lanjut tanpa tekanan format baku.",
    output: "OUTPUT: PROFIL GROUNDING SISWA",
    icon: "lucide:user-pen",
    tagClass: "bg-subtle text-neutral-900",
    iconClass: "text-neutral-600",
    outputClass: "text-neutral-500",
    cellBgClass: "bg-white",
  },
  {
    tag: "02",
    title: "Sintesis Awal Berbasis AI",
    description:
      "Asisten AI menyusun pemetaan opsi karir, jurusan kuliah, atau evaluasi wawancara sebagai draf awal yang terstruktur dan transparan.",
    output: "OUTPUT: SARAN SEMENTARA AI",
    icon: "lucide:sparkles",
    tagClass: "bg-amber-100 text-amber-900",
    iconClass: "text-amber-900",
    outputClass: "text-amber-900 font-semibold",
    cellBgClass: "bg-canvas",
  },
  {
    tag: "03",
    title: "Validasi & Arahan Resmi BK",
    description:
      "Guru BK meninjau ringkasan sesi, memberi catatan koreksi, lalu menjadwalkan pendampingan tatap muka bersama siswa bila diperlukan.",
    output: "OUTPUT: REKOMENDASI RESMI SEKOLAH",
    icon: "lucide:badge-check",
    tagClass: "bg-emerald-100 text-emerald-900",
    iconClass: "text-emerald-900",
    outputClass: "text-emerald-900 font-semibold",
    cellBgClass: "bg-emerald-50/40",
  },
];

function getMetricCellBorderClass(index: number): string {
  if (index === 0)
    return "border-b border-neutral-900 sm:border-r lg:border-b-0";
  if (index === 1)
    return "border-b border-neutral-900 lg:border-b-0 lg:border-r";
  if (index === 2)
    return "border-b border-neutral-900 sm:border-b-0 sm:border-r";
  return "";
}
</script>

<template>
  <div
    class="max-w-6xl mx-auto w-full px-4 py-8 md:px-6 md:py-12 lg:px-8 lg:py-16 flex flex-col gap-12 md:gap-16 lg:gap-20"
  >
    <!-- 01 / HERO SECTION (Mobile-First: UI0 Mobile -> Tablet -> Desktop) -->
    <section class="flex flex-col items-start w-full">
      <!-- Left Hero Narrative -->
      <div class="flex-1 max-w-3xl">
        <h1
          class="text-2xl sm:text-3xl lg:text-5xl font-medium tracking-tight text-neutral-900 leading-tight"
        >
          Arahkan Masa Depanmu Dengan Bantuan AI.
          <span
            class="underline decoration-2 decoration-sky-600 underline-offset-4"
          >
            Divalidasi Oleh Guru BK Kalian.
          </span>
        </h1>

        <p
          class="mt-4 md:mt-6 text-sm md:text-base font-light text-neutral-600 max-w-2xl leading-relaxed"
        >
          Bimbingan karir, persiapan studi lanjut D4/S1, simulasi wawancara
          kerja maupun beasiswa, dan ruang konsultasi terenkripsi—menjembatani
          siswa dengan BK sekolah tanpa cemas salah melangkah.
        </p>

        <!-- CTA Group -->
        <div
          class="mt-6 md:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <NuxtLink
            to="/register"
            class="inline-flex items-center justify-center gap-2 min-h-11 px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
          >
            <span>Mulai Konsultasi Gratis</span>
            <Icon name="lucide:arrow-right" class="w-4 h-4 shrink-0" />
          </NuxtLink>

          <a
            href="#etika-guardrail"
            class="inline-flex items-center justify-center min-h-11 px-6 py-3 bg-white hover:bg-subtle text-neutral-900 text-sm font-normal border border-neutral-900 rounded-md transition-colors"
          >
            Lihat Cara Kerja &amp; Etika AI
          </a>
        </div>
      </div>
    </section>

    <!-- UNIFIED METRIC STRIP (1 col Mobile -> 2x2 Tablet -> 4 cols Desktop) -->
    <section aria-label="Statistik platform FuturePath" class="w-full">
      <div
        class="w-full bg-white border border-neutral-900 rounded-md shadow-brutal-sm overflow-hidden"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="(metric, index) in metrics"
            :key="metric.label"
            :class="[
              'p-5 md:p-6 flex flex-col justify-between',
              metric.highlight ? 'bg-subtle' : 'bg-white',
              getMetricCellBorderClass(index),
            ]"
          >
            <span
              :class="[
                'font-mono text-xs uppercase tracking-wider mb-2',
                metric.highlight
                  ? 'text-emerald-900 font-semibold'
                  : 'text-neutral-500',
              ]"
            >
              {{ metric.label }}
            </span>
            <p
              :class="[
                'font-mono text-2xl md:text-3xl font-medium tracking-tight',
                metric.accent ? 'text-sky-700' : 'text-neutral-900',
              ]"
            >
              {{ metric.value }}
            </p>
            <p class="text-xs sm:text-sm font-light text-neutral-600 mt-1.5">
              {{ metric.caption }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <section id="etika-guardrail" class="w-full scroll-mt-20">
      <div
        class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 bg-white border border-neutral-900 rounded-md p-5 md:p-6 lg:p-8 shadow-brutal"
      >
        <!-- Left Philosophy Column -->
        <div class="lg:col-span-5 flex flex-col justify-between gap-6">
          <div class="space-y-4">
            <span
              class="inline-block px-2.5 py-1 bg-amber-100 text-amber-900 border border-neutral-900 font-mono text-xs rounded-sm uppercase tracking-wider font-semibold"
            >
              [ETIKA AI • GUARDRAIL KETAT]
            </span>

            <h2
              class="text-xl md:text-2xl font-medium tracking-tight text-neutral-900 leading-snug"
            >
              Mengapa AI Saja Tidak Cukup Bagi Masa Depan Siswa?
            </h2>

            <p class="text-sm font-light text-neutral-600 leading-relaxed">
              AI FuturePath hanya berperan sebagai asisten pengurai draf awal.
              Keputusan arah karir, validasi beasiswa KIP-Kuliah, mediasi
              keluarga, dan arahan konseling sepenuhnya berada di bawah otoritas
              resmi Guru BK sekolahmu.
            </p>

            <ul class="space-y-3 text-xs sm:text-sm text-neutral-900 pt-1">
              <li class="flex items-start gap-2.5">
                <Icon
                  name="lucide:check-circle-2"
                  class="w-4 h-4 text-emerald-800 shrink-0 mt-0.5"
                />
                <span>
                  <strong class="font-medium"
                    >Tidak ada keputusan sepihak:</strong
                  >
                  Algoritma tidak berhak melarang atau mewajibkan jurusan
                  tertentu.
                </span>
              </li>
              <li class="flex items-start gap-2.5">
                <Icon
                  name="lucide:shield-alert"
                  class="w-4 h-4 text-rose-800 shrink-0 mt-0.5"
                />
                <span>
                  <strong class="font-medium">Deteksi krisis langsung:</strong>
                  Sinyal stres berat atau kebutuhan mendesak langsung diarahkan
                  ke Guru BK.
                </span>
              </li>
              <li class="flex items-start gap-2.5">
                <Icon
                  name="lucide:lock"
                  class="w-4 h-4 text-sky-700 shrink-0 mt-0.5"
                />
                <span>
                  <strong class="font-medium"
                    >Perlindungan data terstandar:</strong
                  >
                  Rekam riwayat belajar siswa tersimpan aman dan tidak
                  diperjualbelikan.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <!-- Right Interactive-Style 3-Bubble Hierarchy Preview -->
        <div
          class="lg:col-span-7 bg-canvas border border-neutral-900 rounded-md p-4 md:p-5 flex flex-col gap-4"
        >
          <!-- Preview Header Bar -->
          <div
            class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-900"
          >
            <div class="flex items-center gap-2 min-w-0">
              <span
                class="w-2.5 h-2.5 rounded-full bg-neutral-300 border border-neutral-900 shrink-0"
              />
              <span
                class="w-2.5 h-2.5 rounded-full bg-amber-200 border border-neutral-900 shrink-0"
              />
              <span
                class="w-2.5 h-2.5 rounded-full bg-emerald-200 border border-neutral-900 shrink-0"
              />
              <span
                class="font-mono text-xs text-neutral-500 uppercase truncate ml-1"
              >
                SIMULASI KANVAS KONSULTASI #FP-7819
              </span>
            </div>
            <span
              class="font-mono text-xs px-2 py-0.5 bg-emerald-100 text-emerald-900 border border-neutral-900 rounded-sm font-semibold shrink-0"
            >
              TERVALIDASI BK
            </span>
          </div>

          <!-- 3-Tier Conversation Sample -->
          <div class="flex flex-col gap-3.5">
            <!-- 1. Student Bubble -->
            <div class="flex flex-col items-end self-end w-11/12 sm:w-5/6">
              <span class="font-mono text-xs text-neutral-500 mb-1">
                RIAN • KELAS XII SMK
              </span>
              <div
                class="bg-sky-100 border border-neutral-900 rounded-md p-3.5 text-neutral-900 text-xs sm:text-sm leading-relaxed"
              >
                “Saya bingung antara tuntutan keluarga untuk langsung kerja atau
                lanjut kuliah D4 Rekayasa Perangkat Lunak. Takut biaya UKT
                membebani adik-adik saya...”
              </div>
            </div>

            <!-- 2. Provisional AI Bubble -->
            <div class="flex flex-col items-start self-start w-full sm:w-11/12">
              <div
                class="inline-flex items-center gap-1.5 px-2 py-0.5 mb-1 bg-amber-100 text-amber-900 border border-neutral-900 rounded-sm font-mono text-xs font-semibold uppercase"
              >
                <Icon name="lucide:lightbulb" class="w-3.5 h-3.5 shrink-0" />
                <span>[ASISTEN AI • SARAN SEMENTARA]</span>
              </div>
              <div
                class="bg-subtle border border-neutral-400 rounded-md p-3.5 text-neutral-800 text-xs sm:text-sm font-light leading-relaxed"
              >
                Dilema ini dapat dikompromikan melalui 2 opsi awal: (1) Skema
                KIP-Kuliah D4 Vokasi dengan pembebasan UKT + tunjangan biaya
                hidup, atau (2) Program magang industri berbayar. Dokumen
                beasiswa perlu ditinjau Guru BK sekolah.
              </div>
            </div>

            <!-- 3. Official Verified Guru BK Bubble -->
            <div class="flex flex-col items-start self-start w-full">
              <div
                class="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-900 uppercase mb-1"
              >
                <Icon name="lucide:badge-check" class="w-4 h-4 shrink-0" />
                <span>[GURU BK • RESMI / TERVERIFIKASI]</span>
              </div>
              <div
                class="w-full bg-emerald-100 border-2 border-neutral-900 rounded-md p-4 text-neutral-900 text-xs sm:text-sm shadow-brutal-sm leading-relaxed"
              >
                <p class="font-semibold text-emerald-950 mb-1">
                  Ibu Dra. Nurhaliza, M.Pd (Konselor BK Sekolah)
                </p>
                <p>
                  “Halo Rian, Ibu sudah menelaah portofolio nilai dan proyek
                  belajarmu. Rian berpeluang besar melalui jalur KIP-Kuliah D4
                  Vokasi. Besok <strong>Kamis jam 10.00</strong> kita diskusikan
                  bersama orang tuamu di Ruang BK ya.”
                </p>
                <div
                  class="mt-3 pt-2 border-t border-neutral-900/20 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-emerald-900"
                >
                  <span>JADWAL TEMU TERDAFTAR DI RUANG BK</span>
                  <span class="font-semibold">STATUS: TERVALIDASI</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="layanan" class="w-full scroll-mt-20">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
        <article
          v-for="pillar in servicePillars"
          :key="pillar.tag"
          class="bg-white border border-neutral-900 rounded-md p-5 md:p-6 flex flex-col justify-between gap-5 hover:shadow-brutal transition-all duration-100"
        >
          <div>
            <div class="flex items-center justify-between mb-4">
              <span
                :class="[
                  'w-10 h-10 rounded-sm border border-neutral-900 flex items-center justify-center',
                  pillar.iconBoxClass,
                ]"
              >
                <Icon
                  :name="pillar.icon"
                  :class="['w-5 h-5', pillar.iconClass]"
                />
              </span>
            </div>

            <h3 class="text-base md:text-lg font-medium text-neutral-900 mb-2">
              {{ pillar.title }}
            </h3>
            <p class="text-sm font-light text-neutral-600 leading-relaxed">
              {{ pillar.description }}
            </p>
          </div>

          <ul
            class="pt-4 border-t border-neutral-900 flex flex-col gap-2 font-mono text-xs text-neutral-700"
          >
            <li
              v-for="bullet in pillar.bullets"
              :key="bullet"
              class="flex items-center gap-2"
            >
              <span class="w-1.5 h-1.5 bg-neutral-900 rounded-full shrink-0" />
              <span>{{ bullet }}</span>
            </li>
          </ul>
        </article>
      </div>
    </section>

    <section id="alur-pendampingan" class="w-full scroll-mt-20">
      <div
        class="w-full grid grid-cols-1 md:grid-cols-3 bg-white border border-neutral-900 rounded-md divide-y md:divide-y-0 md:divide-x divide-neutral-900 overflow-hidden shadow-brutal-sm"
      >
        <div
          v-for="step in workflowSteps"
          :key="step.tag"
          :class="[
            'p-5 md:p-6 lg:p-7 flex flex-col justify-between gap-6',
            step.cellBgClass,
          ]"
        >
          <div>
            <div class="flex items-center justify-end mb-4">
              <Icon :name="step.icon" :class="['w-5 h-5', step.iconClass]" />
            </div>

            <h3 class="text-base md:text-lg font-medium text-neutral-900 mb-2">
              {{ step.title }}
            </h3>
            <p class="text-sm font-light text-neutral-600 leading-relaxed">
              {{ step.description }}
            </p>
          </div>

          <div
            :class="[
              'pt-4 border-t border-neutral-300 font-mono text-xs uppercase',
              step.outputClass,
            ]"
          >
            {{ step.output }}
          </div>
        </div>
      </div>
    </section>

    <!-- BOTTOM CTA BOX -->
    <section id="cta-akhir" class="w-full scroll-mt-20">
      <div
        class="bg-white border-2 border-neutral-900 rounded-md p-6 md:p-8 lg:p-10 shadow-brutal flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
      >
        <div class="max-w-2xl space-y-2">
          <span
            class="font-mono text-xs uppercase tracking-wider text-sky-700 font-semibold block"
          >
            INTEGRASI MUDAH • TANPA BIAYA UNTUK SISWA
          </span>
          <h2
            class="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900 leading-snug"
          >
            Wujudkan Masa Depan yang Lebih Pasti Hari Ini.
          </h2>
          <p
            class="text-sm md:text-base font-light text-neutral-600 leading-relaxed"
          >
            Mulai eksplorasi tanpa rasa ragu. Bergabunglah bersama pelajar
            SMA/SMK yang melangkah mantap dengan panduan berbasis data dan
            supervisi Guru BK.
          </p>
        </div>

        <div class="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
          <NuxtLink
            to="/register"
            class="inline-flex items-center justify-center gap-2 min-h-11 px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100"
          >
            <span>Daftar</span>
            <Icon name="lucide:arrow-right" class="w-4 h-4 shrink-0" />
          </NuxtLink>

          <NuxtLink
            to="/login"
            class="inline-flex items-center justify-center min-h-11 px-6 py-3 bg-subtle hover:bg-canvas text-neutral-900 text-sm font-medium border border-neutral-900 rounded-md transition-colors"
          >
            Masuk
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
