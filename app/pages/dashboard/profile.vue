<script setup lang="ts">
import type { MultiSelectOption } from "~/components/ui/MultiSelect.vue";
import type { Database } from "~/types/database.types";

interface SkillCategoryRecord {
  id: string;
  name: string;
}

interface SkillRecord {
  id: string;
  name: string;
  category: SkillCategoryRecord | null;
}

interface InstitutionRecord {
  id: string;
  name: string;
  type: string;
}

interface UserSkillRow {
  id: string;
  proficiency_level: string | null;
  skill: SkillRecord | null;
}

interface UserEducationRow {
  id: string;
  major: string;
  start_year: number;
  end_year: number | null;
  institution: InstitutionRecord | null;
}

interface EducationEntry {
  institution_id: string;
  major: string;
  start_year: number | null;
  end_year: number | null;
}

definePageMeta({
  layout: "dashboard",
  middleware: ["role"],
  allowedRoles: ["student", "teacher", "head_teacher", "admin", "super_admin"],
});

useSeoMeta({
  title: "Profil Saya - Kelola Data Diri & Keahlian | FuturePath",
  description:
    "Atur data diri, latar belakang pendidikan SMA/SMK, hard skill, soft skill, dan informasi profilmu biar rekomendasi karir dari FuturePath makin akurat dan personal.",
  ogTitle: "Profil Saya - FuturePath",
  ogDescription:
    "Kelola informasi pribadi dan keahlianmu untuk mendapatkan rekomendasi karir yang lebih akurat.",
  ogUrl: "/dashboard/profile",
  robots: "noindex, nofollow",
});

const route = useRoute();
const supabase = useSupabaseClient<Database>();
const user = useSupabaseUser();
const { fetchProfile: refreshGlobalProfile } = useProfile();
const { role, fetchUserRole } = useUserRole();

const isBkRole = computed(
  () =>
    role.value === "teacher" ||
    role.value === "head_teacher" ||
    role.value === "admin",
);

const shouldUseBkLayout = computed(
  () =>
    isBkRole.value ||
    (role.value === "super_admin" && route.query.portal === "bk"),
);

function syncProfileLayout() {
  setPageLayout(shouldUseBkLayout.value ? "bk" : "dashboard");
}

watch(shouldUseBkLayout, syncProfileLayout, { immediate: true });

const profileCopy = computed(() => {
  if (role.value === "teacher") {
    return {
      heading: "Profil & Kompetensi Guru BK",
      subtitle:
        "Kelola informasi pribadi, kompetensi keahlian, dan riwayat pendidikan akun Guru BK sekolahmu.",
      badge: "Guru BK Terverifikasi",
    };
  }
  if (role.value === "head_teacher") {
    return {
      heading: "Profil & Kompetensi Kepala Guru BK",
      subtitle:
        "Kelola informasi pribadi, kompetensi keahlian, dan riwayat pendidikan akun Kepala Guru BK.",
      badge: "Kepala Guru Terverifikasi",
    };
  }
  if (role.value === "admin") {
    return {
      heading: "Profil Akun Admin Sekolah",
      subtitle:
        "Kelola informasi pribadi, kompetensi keahlian, dan riwayat pendidikan akun Admin Sekolah.",
      badge: "Admin Sekolah Terverifikasi",
    };
  }
  if (role.value === "super_admin") {
    return {
      heading: "Profil Akun Super Admin",
      subtitle:
        "Kelola informasi pribadi, kompetensi keahlian, dan riwayat pendidikan akun Super Admin.",
      badge: "Super Admin Terverifikasi",
    };
  }
  return {
    heading: "Profil & Kompetensi Siswa",
    subtitle:
      "Kelola data diri, daftar keahlian, dan riwayat pendidikan sebagai acuan dasar (context grounding) AI serta bahan tinjauan Guru BK.",
    badge: "Siswa Terverifikasi",
  };
});

const userEmail = computed(() => user.value?.email || "-");
const userAvatar = computed(() => {
  const metadata = user.value?.user_metadata as
    | Record<string, unknown>
    | undefined;
  return typeof metadata?.avatar_url === "string" ? metadata.avatar_url : "";
});
const userInitial = computed(() =>
  (form.full_name || form.username || "S").charAt(0).toUpperCase(),
);

const loadingProfile = ref(true);
const saving = ref(false);
const showSuccess = ref(false);
const errorMsg = ref("");

const form = reactive({
  username: "",
  full_name: "",
  birth_date: "",
  educations: [] as EducationEntry[],
});

const selectedHardSkills = ref<MultiSelectOption[]>([]);
const selectedSoftSkills = ref<MultiSelectOption[]>([]);

const allSkills = ref<SkillRecord[]>([]);
const allInstitutions = ref<InstitutionRecord[]>([]);

const hardSkillOptions = computed<MultiSelectOption[]>(() =>
  allSkills.value
    .filter((s) => s.category?.name === "Hard Skill")
    .map((s) => ({ id: s.id, name: s.name, category: s.category?.name })),
);

const softSkillOptions = computed<MultiSelectOption[]>(() =>
  allSkills.value
    .filter((s) => s.category?.name === "Soft Skill")
    .map((s) => ({ id: s.id, name: s.name, category: s.category?.name })),
);

const institutionGroups = computed(() => {
  const groups: Record<string, { id: string; name: string }[]> = {};
  for (const inst of allInstitutions.value) {
    if (!groups[inst.type]) groups[inst.type] = [];
    groups[inst.type].push({ id: inst.id, name: inst.name });
  }
  return Object.entries(groups).map(([type, items]) => ({ type, items }));
});

const primaryEducationLabel = computed(() => {
  const first = form.educations[0];
  if (!first) return "Belum diisi";
  const inst = allInstitutions.value.find(
    (item) => item.id === first.institution_id,
  );
  if (inst && first.major) return `${inst.name} • ${first.major}`;
  if (first.major) return first.major;
  return inst?.name || "Belum diisi";
});

function isValidUUID(val: unknown): val is string {
  if (typeof val !== "string" || !val) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    val,
  );
}

function getAuthenticatedUserId(): string | null {
  const currentUser = user.value as { sub?: string; id?: string } | null;
  const candidate = currentUser?.sub || currentUser?.id;
  return isValidUUID(candidate) ? candidate : null;
}

function getUserMetadataString(key: string): string {
  const metadata = user.value?.user_metadata as
    | Record<string, unknown>
    | undefined;
  return typeof metadata?.[key] === "string" ? (metadata[key] as string) : "";
}

function addEducation() {
  form.educations.push({
    institution_id: "",
    major: "",
    start_year: null,
    end_year: null,
  });
}

function removeEducation(index: number) {
  form.educations.splice(index, 1);
}

async function loadProfile() {
  loadingProfile.value = true;
  try {
    const [skillsResult, institutionsResult] = await Promise.all([
      supabase
        .from("skills")
        .select(
          `
          id,
          name,
          category:skill_categories (
            id,
            name
          )
        `,
        )
        .is("deleted_at", null)
        .order("name"),
      supabase
        .from("institutions")
        .select("id, name, type")
        .is("deleted_at", null)
        .order("type")
        .order("name"),
    ]);

    allSkills.value = (skillsResult.data ?? []) as unknown as SkillRecord[];
    allInstitutions.value = (institutionsResult.data ??
      []) as unknown as InstitutionRecord[];

    const userId = getAuthenticatedUserId();
    if (!userId) return;

    const { data: profile } = await supabase
      .from("users")
      .select("id, full_name, username, birth_date, auth_provider, created_at")
      .eq("id", userId)
      .is("deleted_at", null)
      .single();

    if (profile) {
      form.username = profile.username || getUserMetadataString("username");
      form.full_name = profile.full_name || getUserMetadataString("full_name");
      form.birth_date = profile.birth_date || "";
    } else {
      form.username = getUserMetadataString("username");
      form.full_name = getUserMetadataString("full_name");
    }

    const { data: userSkills } = await supabase
      .from("user_skills")
      .select(
        `
        id,
        proficiency_level,
        skill:skills (
          id,
          name,
          category:skill_categories (
            id,
            name
          )
        )
      `,
      )
      .eq("user_id", userId)
      .is("deleted_at", null);

    const typedSkills = (userSkills ?? []) as unknown as UserSkillRow[];

    selectedHardSkills.value = typedSkills
      .filter((us) => us.skill?.category?.name === "Hard Skill")
      .map((us) => ({ id: us.skill!.id, name: us.skill!.name }));

    selectedSoftSkills.value = typedSkills
      .filter((us) => us.skill?.category?.name === "Soft Skill")
      .map((us) => ({ id: us.skill!.id, name: us.skill!.name }));

    const { data: userEducations } = await supabase
      .from("user_educations")
      .select(
        `
        id,
        major,
        start_year,
        end_year,
        institution:institutions (
          id,
          name,
          type
        )
      `,
      )
      .eq("user_id", userId)
      .is("deleted_at", null);

    const typedEducations = (userEducations ??
      []) as unknown as UserEducationRow[];

    form.educations = typedEducations.map((ue) => ({
      institution_id: ue.institution?.id || "",
      major: ue.major || "",
      start_year: ue.start_year,
      end_year: ue.end_year,
    }));
  } catch (err: unknown) {
    console.error("Failed to load profile:", err);
    form.username = getUserMetadataString("username");
    form.full_name = getUserMetadataString("full_name");
  } finally {
    loadingProfile.value = false;
  }
}

async function saveProfile() {
  const userId = getAuthenticatedUserId();
  if (!userId) {
    errorMsg.value =
      "Sesi login tidak valid. Silakan refresh halaman dan login ulang.";
    return;
  }

  saving.value = true;
  errorMsg.value = "";

  try {
    const { error: profileError } = await supabase
      .from("users")
      .update({
        username: form.username || null,
        full_name: form.full_name,
        birth_date: form.birth_date || null,
        updated_by: userId,
      })
      .eq("id", userId);

    if (profileError) throw profileError;

    const allSelectedSkills = [
      ...selectedHardSkills.value,
      ...selectedSoftSkills.value,
    ].filter((s) => isValidUUID(s.id));

    await supabase.from("user_skills").delete().eq("user_id", userId);

    if (allSelectedSkills.length > 0) {
      const skillRows = allSelectedSkills.map((s) => ({
        user_id: userId,
        skill_id: s.id,
        proficiency_level: null as string | null,
        created_by: userId,
      }));

      const { error: skillError } = await supabase
        .from("user_skills")
        .insert(skillRows);

      if (skillError) throw skillError;
    }

    await supabase.from("user_educations").delete().eq("user_id", userId);

    const validEducations = form.educations.filter(
      (e) => isValidUUID(e.institution_id) && e.major?.trim() && e.start_year,
    );

    if (validEducations.length > 0) {
      const eduRows = validEducations.map((e) => ({
        user_id: userId,
        institution_id: e.institution_id,
        major: e.major,
        start_year: e.start_year as number,
        end_year: e.end_year || null,
        created_by: userId,
      }));

      const { error: eduError } = await supabase
        .from("user_educations")
        .insert(eduRows);

      if (eduError) throw eduError;
    }

    await refreshGlobalProfile(true);
    showSuccess.value = true;
    setTimeout(() => {
      showSuccess.value = false;
    }, 3000);
  } catch (err: unknown) {
    console.error("Failed to save profile:", err);
    errorMsg.value =
      err instanceof Error
        ? err.message
        : "Gagal menyimpan profil. Silakan coba lagi.";
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  if (!role.value) {
    await fetchUserRole();
  }
  syncProfileLayout();
  await loadProfile();
});
</script>

<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <!-- Page Header -->
    <header class="space-y-2">
      <div>
        <h1
          class="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900"
        >
          {{ profileCopy.heading }}
        </h1>
        <p
          class="text-sm font-light text-neutral-600 mt-1 max-w-2xl leading-relaxed"
        >
          {{ profileCopy.subtitle }}
        </p>
      </div>
    </header>

    <!-- Loading Skeleton -->
    <div v-if="loadingProfile" class="space-y-4">
      <div
        class="bg-white border border-neutral-900 rounded-md p-6 animate-pulse space-y-4"
      >
        <div class="flex items-center gap-4">
          <div
            class="w-16 h-16 rounded-md bg-subtle border border-neutral-300"
          />
          <div class="space-y-2 flex-1">
            <div class="h-5 w-48 bg-neutral-200 rounded-sm" />
            <div class="h-3.5 w-64 bg-subtle rounded-sm" />
          </div>
        </div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div
          class="h-64 bg-white border border-neutral-900 rounded-md animate-pulse"
        />
        <div
          class="h-64 bg-white border border-neutral-900 rounded-md animate-pulse"
        />
      </div>
    </div>

    <template v-else>
      <!-- Identity Summary Card -->
      <section
        class="bg-white border border-neutral-900 rounded-md p-4 md:p-6 shadow-brutal-sm space-y-4"
      >
        <div
          class="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div class="flex items-start sm:items-center gap-4 min-w-0">
            <div
              class="w-14 h-14 md:w-16 md:h-16 rounded-md bg-sky-100 border border-neutral-900 flex items-center justify-center overflow-hidden shrink-0"
            >
              <img
                v-if="userAvatar"
                :src="userAvatar"
                :alt="form.full_name"
                class="w-full h-full object-cover"
              />
              <span v-else class="font-mono text-2xl font-bold text-sky-700">{{
                userInitial
              }}</span>
            </div>

            <div class="min-w-0 space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-lg font-medium text-neutral-900 truncate">
                  {{ form.full_name || form.username || "Pengguna" }}
                </h2>
                <span
                  class="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-900 border border-neutral-900 rounded-sm font-mono text-xs font-medium uppercase"
                >
                  <Icon name="lucide:badge-check" class="w-3.5 h-3.5" />
                  {{ profileCopy.badge }}
                </span>
              </div>
              <p class="font-mono text-xs text-neutral-500 truncate">
                {{ userEmail }}
              </p>
              <p class="text-xs text-neutral-600 truncate">
                Pendidikan Utama:
                <strong class="font-medium text-neutral-900">{{
                  primaryEducationLabel
                }}</strong>
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Profile Editable Form -->
      <form class="space-y-6" @submit.prevent="saveProfile">
        <!-- 2-Column Grid: Personal Info + Skills -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <!-- Card INFORMASI PRIBADI -->
          <section
            class="lg:col-span-6 bg-white border border-neutral-900 rounded-md p-4 md:p-6 space-y-4"
          >
            <div
              class="flex items-center justify-between border-b border-neutral-900 pb-2"
            >
              <span
                class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
              >
                Informasi Pribadi
              </span>
              <Icon name="lucide:user" class="w-4 h-4 text-neutral-600" />
            </div>

            <div class="space-y-4">
              <div class="space-y-1.5">
                <label
                  for="profile-username"
                  class="block font-mono text-xs uppercase text-neutral-600"
                >
                  Username
                </label>
                <input
                  id="profile-username"
                  v-model="form.username"
                  type="text"
                  placeholder="Username unik kamu"
                  class="w-full min-h-11 px-3.5 py-2.5 bg-white text-sm font-normal text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1"
                />
              </div>

              <div class="space-y-1.5">
                <label
                  for="profile-fullname"
                  class="block font-mono text-xs uppercase text-neutral-600"
                >
                  Nama Lengkap
                </label>
                <input
                  id="profile-fullname"
                  v-model="form.full_name"
                  type="text"
                  placeholder="Nama lengkap kamu"
                  class="w-full min-h-11 px-3.5 py-2.5 bg-white text-sm font-normal text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1"
                />
              </div>

              <div class="space-y-1.5">
                <label
                  for="profile-email"
                  class="block font-mono text-xs uppercase text-neutral-600"
                >
                  Email Terdaftar
                </label>
                <div class="relative flex items-center">
                  <input
                    id="profile-email"
                    :value="userEmail"
                    type="email"
                    readonly
                    class="w-full min-h-11 pl-3.5 pr-10 py-2.5 bg-subtle text-sm font-mono text-neutral-600 border border-neutral-900 rounded-md cursor-not-allowed focus:outline-none"
                  />
                  <Icon
                    name="lucide:lock"
                    class="w-4 h-4 text-neutral-500 absolute right-3 pointer-events-none"
                  />
                </div>
              </div>

              <div class="space-y-1.5">
                <label
                  for="profile-birthdate"
                  class="block font-mono text-xs uppercase text-neutral-600"
                >
                  Tanggal Lahir
                </label>
                <input
                  id="profile-birthdate"
                  v-model="form.birth_date"
                  type="date"
                  class="w-full min-h-11 px-3.5 py-2.5 bg-white text-sm font-normal text-neutral-900 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1"
                />
              </div>
            </div>
          </section>

          <!-- Card KEAHLIAN & KOMPETENSI -->
          <section
            class="lg:col-span-6 bg-white border border-neutral-900 rounded-md p-4 md:p-6 space-y-5"
          >
            <div
              class="flex items-center justify-between border-b border-neutral-900 pb-2"
            >
              <span
                class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
              >
                Keahlian &amp; Kompetensi
              </span>
              <Icon name="lucide:sparkles" class="w-4 h-4 text-neutral-600" />
            </div>

            <div class="space-y-5">
              <UiMultiSelect
                v-model="selectedHardSkills"
                :options="hardSkillOptions"
                label="Hard Skills (Teknis)"
                placeholder="Cari hard skill (misal: Vue.js, Python, Figma...)"
              />

              <div class="border-t border-neutral-300 pt-4">
                <UiMultiSelect
                  v-model="selectedSoftSkills"
                  :options="softSkillOptions"
                  label="Soft Skills (Karakter)"
                  placeholder="Cari soft skill (misal: Komunikasi, Problem Solving...)"
                />
              </div>
            </div>
          </section>
        </div>

        <!-- Card RIWAYAT PENDIDIKAN -->
        <section
          class="bg-white border border-neutral-900 rounded-md p-4 md:p-6 space-y-4"
        >
          <div
            class="flex items-center justify-between border-b border-neutral-900 pb-2"
          >
            <span
              class="font-mono text-xs font-medium uppercase tracking-wider text-neutral-900"
            >
              Riwayat Pendidikan
            </span>
            <span class="font-mono text-xs text-neutral-500">
              {{ form.educations.length }} ENTRI
            </span>
          </div>

          <div
            v-if="form.educations.length === 0"
            class="p-4 bg-canvas border border-neutral-300 rounded-md text-center"
          >
            <p class="text-sm font-light text-neutral-600">
              Belum ada riwayat pendidikan. Tambahkan sekolah SMA/SMK dan
              jurusanmu agar AI memahami latar belakang akademismu.
            </p>
          </div>

          <div class="space-y-4">
            <article
              v-for="(edu, index) in form.educations"
              :key="index"
              class="p-4 bg-canvas border border-neutral-900 rounded-md space-y-3"
            >
              <div
                class="flex items-center justify-between border-b border-neutral-300 pb-2"
              >
                <span
                  class="font-mono text-xs font-medium uppercase text-neutral-900"
                >
                  [PENDIDIKAN {{ String(index + 1).padStart(2, "0") }}]
                </span>
                <button
                  type="button"
                  class="inline-flex items-center justify-center min-h-11 min-w-11 -my-2 -mr-2 rounded-md text-rose-900 hover:bg-rose-100 transition-colors"
                  aria-label="Hapus riwayat pendidikan"
                  @click="removeEducation(index)"
                >
                  <Icon name="lucide:trash-2" class="w-4 h-4" />
                </button>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="space-y-1.5">
                  <label
                    class="block font-mono text-xs uppercase text-neutral-600"
                  >
                    Institusi / Sekolah
                  </label>
                  <select
                    v-model="edu.institution_id"
                    class="w-full min-h-11 px-3.5 py-2.5 bg-white text-sm text-neutral-900 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1"
                  >
                    <option value="" disabled>Pilih institusi...</option>
                    <optgroup
                      v-for="group in institutionGroups"
                      :key="group.type"
                      :label="group.type"
                    >
                      <option
                        v-for="inst in group.items"
                        :key="inst.id"
                        :value="inst.id"
                      >
                        {{ inst.name }}
                      </option>
                    </optgroup>
                  </select>
                </div>

                <div class="space-y-1.5">
                  <label
                    class="block font-mono text-xs uppercase text-neutral-600"
                  >
                    Jurusan / Program Keahlian
                  </label>
                  <input
                    v-model="edu.major"
                    type="text"
                    placeholder="Contoh: Rekayasa Perangkat Lunak"
                    class="w-full min-h-11 px-3.5 py-2.5 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1"
                  />
                </div>

                <div class="space-y-1.5">
                  <label
                    class="block font-mono text-xs uppercase text-neutral-600"
                  >
                    Tahun Masuk
                  </label>
                  <input
                    v-model.number="edu.start_year"
                    type="number"
                    min="2000"
                    max="2030"
                    placeholder="2023"
                    class="w-full min-h-11 px-3.5 py-2.5 bg-white text-sm font-mono text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1"
                  />
                </div>

                <div class="space-y-1.5">
                  <label
                    class="block font-mono text-xs uppercase text-neutral-600"
                  >
                    Tahun Lulus / Estimasi
                  </label>
                  <input
                    v-model.number="edu.end_year"
                    type="number"
                    min="2000"
                    max="2035"
                    placeholder="2026"
                    class="w-full min-h-11 px-3.5 py-2.5 bg-white text-sm font-mono text-neutral-900 placeholder:text-neutral-400 border border-neutral-900 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-1"
                  />
                </div>
              </div>
            </article>

            <button
              type="button"
              class="w-full min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-neutral-900 text-sm font-medium border border-neutral-900 rounded-md hover:bg-subtle transition-colors"
              @click="addEducation"
            >
              <Icon name="lucide:plus-circle" class="w-4 h-4" />
              <span>Tambah Riwayat Pendidikan</span>
            </button>
          </div>
        </section>

        <!-- Action Footer Bar -->
        <section
          class="bg-white border border-neutral-900 rounded-md p-4 shadow-brutal-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div class="flex items-center gap-2 text-neutral-600">
            <span class="w-2 h-2 rounded-full bg-emerald-700 shrink-0" />
            <p class="font-mono text-xs">
              Perubahan profil otomatis memperbarui konteks konsultasi AI.
            </p>
          </div>

          <button
            type="submit"
            :disabled="saving"
            class="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-11 px-6 py-2.5 bg-sky-600 text-white text-sm font-medium border border-neutral-900 rounded-md shadow-brutal hover:bg-sky-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all duration-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Icon
              v-if="saving"
              name="lucide:loader-2"
              class="w-4 h-4 animate-spin"
            />
            <Icon v-else name="lucide:save" class="w-4 h-4" />
            <span>{{
              saving ? "Menyimpan..." : "Simpan Perubahan Profil"
            }}</span>
          </button>
        </section>
      </form>

      <!-- Error Toast -->
      <Transition
        enter-active-class="transition-opacity duration-150"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="errorMsg"
          class="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-50 flex items-center gap-2.5 px-4 py-3 bg-rose-100 text-rose-900 border border-neutral-900 rounded-md shadow-brutal-sm max-w-md"
        >
          <Icon name="lucide:alert-circle" class="w-4 h-4 shrink-0" />
          <span class="text-sm font-medium">{{ errorMsg }}</span>
        </div>
      </Transition>

      <!-- Success Toast -->
      <Transition
        enter-active-class="transition-opacity duration-150"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="showSuccess"
          class="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-50 flex items-center gap-2.5 px-4 py-3 bg-emerald-100 text-emerald-900 border border-neutral-900 rounded-md shadow-brutal-sm max-w-md"
        >
          <Icon name="lucide:check-circle-2" class="w-4 h-4 shrink-0" />
          <span class="font-mono text-xs font-medium uppercase"
            >Profil berhasil disimpan &amp; siap untuk Grounding AI</span
          >
        </div>
      </Transition>
    </template>
  </div>
</template>
