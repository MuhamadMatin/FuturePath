<script setup lang="ts">
import type { UserRoleCode } from "~/types/database.types";

interface ManagedUserItem {
  id: string;
  full_name: string;
  username: string | null;
  auth_provider: string;
  created_at: string;
  role_code: UserRoleCode;
  role_name: string;
  can_modify: boolean;
  is_self: boolean;
}

interface TeachersApiResponse {
  callerRole: UserRoleCode;
  assignableRoles: UserRoleCode[];
  staff: ManagedUserItem[];
  students: ManagedUserItem[];
}

definePageMeta({
  layout: "bk",
  middleware: ["role"],
  allowedRoles: ["head_teacher", "admin", "super_admin"],
});

useSeoMeta({
  title: "Kelola Akun Guru BK - Kepala Guru & Admin | FuturePath",
  description:
    "Manajemen akun Guru BK secara manual dan penetapan peran konselor sekolah FuturePath.",
  robots: "noindex, nofollow",
});

const { authFetch } = useAuthFetch();

const loading = ref(true);
const creating = ref(false);
const updatingUserId = ref<string | null>(null);
const loadError = ref<string | null>(null);
const formSuccess = ref<string | null>(null);
const formError = ref<string | null>(null);
const roleActionFeedback = ref<string | null>(null);
const roleActionError = ref<string | null>(null);

const callerRole = ref<UserRoleCode>("head_teacher");
const assignableRoles = ref<UserRoleCode[]>(["student", "teacher"]);
const staffList = ref<ManagedUserItem[]>([]);
const studentList = ref<ManagedUserItem[]>([]);
const studentSearch = ref("");

const newTeacherForm = reactive({
  fullName: "",
  username: "",
  email: "",
  password: "",
  targetRole: "teacher" as "teacher" | "head_teacher" | "admin",
});

const creationRoleOptions = computed(() => {
  const options: Array<{ code: "teacher" | "head_teacher" | "admin"; label: string }> = [
    { code: "teacher", label: "Guru BK (teacher)" },
  ];
  if (callerRole.value === "admin" || callerRole.value === "super_admin") {
    options.push({ code: "head_teacher", label: "Kepala Guru BK (head_teacher)" });
  }
  if (callerRole.value === "super_admin") {
    options.push({ code: "admin", label: "Admin Sekolah (admin)" });
  }
  return options;
});

const filteredStudents = computed(() => {
  const q = studentSearch.value.trim().toLowerCase();
  if (!q) return studentList.value.slice(0, 20);
  return studentList.value
    .filter((s) =>
      `${s.full_name} ${s.username || ""}`.toLowerCase().includes(q),
    )
    .slice(0, 20);
});

function getRoleBadgeClasses(code: UserRoleCode): string {
  if (code === "super_admin") return "bg-sky-600 text-white border-neutral-900";
  if (code === "admin") return "bg-sky-100 text-sky-900 border-neutral-900";
  if (code === "head_teacher") return "bg-amber-100 text-amber-950 border-neutral-900";
  if (code === "teacher") return "bg-emerald-100 text-emerald-950 border-neutral-900";
  return "bg-subtle text-neutral-700 border-neutral-400";
}

function getRoleDisplayName(code: UserRoleCode): string {
  const map: Record<UserRoleCode, string> = {
    student: "Siswa",
    teacher: "Guru BK",
    head_teacher: "Kepala Guru",
    admin: "Admin Sekolah",
    super_admin: "Super Admin",
  };
  return map[code] || code;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

async function fetchTeachersData() {
  loading.value = true;
  loadError.value = null;
  try {
    const data = await authFetch<TeachersApiResponse>(
      "/api/head-teacher/teachers",
    );
    callerRole.value = data.callerRole;
    assignableRoles.value = data.assignableRoles;
    staffList.value = data.staff || [];
    studentList.value = data.students || [];
  } catch (err: unknown) {
    console.error("[Kelola Guru] Failed to load:", err);
    loadError.value =
      "Gagal memuat data manajemen akun guru. Pastikan peran Anda memiliki akses dan migrasi 005/006 sudah dijalankan.";
  } finally {
    loading.value = false;
  }
}

async function handleCreateTeacher() {
  formError.value = null;
  formSuccess.value = null;
  creating.value = true;

  try {
    const created = await authFetch<{
      full_name: string;
      username: string;
      email: string;
      role_name: string;
    }>("/api/head-teacher/teachers", {
      method: "POST",
      body: {
        fullName: newTeacherForm.fullName,
        username: newTeacherForm.username,
        email: newTeacherForm.email,
        password: newTeacherForm.password,
        targetRole: newTeacherForm.targetRole,
      },
    });

    formSuccess.value = `Akun ${created.role_name} untuk ${created.full_name} (@${created.username}) berhasil dibuat dan langsung aktif.`;
    newTeacherForm.fullName = "";
    newTeacherForm.username = "";
    newTeacherForm.email = "";
    newTeacherForm.password = "";
    newTeacherForm.targetRole = "teacher";

    await fetchTeachersData();
  } catch (err: unknown) {
    console.error("[Kelola Guru] Create error:", err);
    const serverMsg =
      typeof err === "object" && err !== null && "data" in err
        ? (err as { data?: { message?: string } }).data?.message
        : undefined;
    formError.value =
      serverMsg ||
      "Gagal membuat akun baru. Pastikan SUPABASE_SERVICE_ROLE_KEY sudah diatur di .env server.";
  } finally {
    creating.value = false;
  }
}

async function handleChangeUserRole(
  targetUser: ManagedUserItem,
  newRoleCode: UserRoleCode,
) {
  if (targetUser.role_code === newRoleCode || updatingUserId.value) return;

  roleActionFeedback.value = null;
  roleActionError.value = null;
  updatingUserId.value = targetUser.id;

  try {
    await authFetch(`/api/head-teacher/teachers/${targetUser.id}/role`, {
      method: "PATCH",
      body: { roleCode: newRoleCode },
    });

    roleActionFeedback.value = `Peran ${targetUser.full_name} berhasil diperbarui menjadi ${getRoleDisplayName(newRoleCode)}.`;
    await fetchTeachersData();
  } catch (err: unknown) {
    console.error("[Kelola Guru] Role update error:", err);
    const serverMsg =
      typeof err === "object" && err !== null && "data" in err
        ? (err as { data?: { message?: string } }).data?.message
        : undefined;
    roleActionError.value =
      serverMsg || "Gagal mengubah peran akun tersebut.";
  } finally {
    updatingUserId.value = null;
  }
}

onMounted(() => {
  void fetchTeachersData();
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
          03 / MANAJEMEN SEKOLAH • KONTROL PERAN SINGLE-ROLE RBAC
        </p>
        <h1
          class="text-2xl md:text-3xl font-medium tracking-tight text-neutral-900"
        >
          Kelola Akun Guru BK
        </h1>
        <p class="text-sm font-light text-neutral-600 max-w-2xl leading-relaxed">
          Pendaftaran publik otomatis berstatus Siswa. Penambahan akun Guru BK
          baru maupun perubahan peran konselor hanya dapat dilakukan dari halaman
          ini oleh Kepala Guru, Admin Sekolah, atau Super Admin.
        </p>
      </div>

      <span
        :class="[
          'self-start md:self-auto px-3 py-1.5 border rounded-sm font-mono text-xs font-semibold uppercase',
          getRoleBadgeClasses(callerRole),
        ]"
      >
        WEWENANG: {{ getRoleDisplayName(callerRole) }}
      </span>
    </section>

    <!-- Feedback Banners -->
    <div
      v-if="loadError"
      role="alert"
      class="p-4 bg-rose-50 border border-neutral-900 rounded-md text-sm text-rose-950"
    >
      {{ loadError }}
    </div>

    <div
      v-if="roleActionFeedback"
      role="status"
      class="p-3.5 bg-emerald-50 border border-neutral-900 rounded-md text-sm text-emerald-950 flex items-center justify-between gap-3"
    >
      <span>{{ roleActionFeedback }}</span>
      <button
        type="button"
        class="min-h-9 min-w-9 inline-flex items-center justify-center border border-neutral-900 rounded bg-white text-neutral-900"
        @click="roleActionFeedback = null"
      >
        <Icon name="lucide:x" class="w-4 h-4" />
      </button>
    </div>

    <div
      v-if="roleActionError"
      role="alert"
      class="p-3.5 bg-rose-50 border border-neutral-900 rounded-md text-sm text-rose-950 flex items-center justify-between gap-3"
    >
      <span>{{ roleActionError }}</span>
      <button
        type="button"
        class="min-h-9 min-w-9 inline-flex items-center justify-center border border-neutral-900 rounded bg-white text-neutral-900"
        @click="roleActionError = null"
      >
        <Icon name="lucide:x" class="w-4 h-4" />
      </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- LEFT COLUMN: Add New Guru BK Manually -->
      <section
        class="lg:col-span-5 bg-white border-2 border-neutral-900 rounded-md p-5 shadow-brutal space-y-4"
      >
        <div class="border-b border-neutral-300 pb-3 space-y-1">
          <p class="font-mono text-xs uppercase text-sky-700 font-semibold">
            PROVISIONING MANUAL
          </p>
          <h2 class="text-lg font-semibold text-neutral-900">
            Tambah Akun Guru BK Baru
          </h2>
          <p class="text-xs text-neutral-600 leading-relaxed">
            Akun baru akan langsung aktif tanpa verifikasi email manual dan
            otomatis mendapatkan peran yang dipilih.
          </p>
        </div>

        <div
          v-if="formSuccess"
          role="status"
          class="p-3 bg-emerald-50 border border-neutral-900 rounded-md text-xs sm:text-sm text-emerald-950"
        >
          {{ formSuccess }}
        </div>

        <div
          v-if="formError"
          role="alert"
          class="p-3 bg-rose-50 border border-neutral-900 rounded-md text-xs sm:text-sm text-rose-950"
        >
          {{ formError }}
        </div>

        <form class="space-y-3.5" @submit.prevent="handleCreateTeacher">
          <div class="space-y-1">
            <label
              for="teacher-fullname"
              class="block font-mono text-xs font-semibold uppercase text-neutral-900"
            >
              Nama Lengkap *
            </label>
            <input
              id="teacher-fullname"
              v-model="newTeacherForm.fullName"
              type="text"
              required
              :disabled="creating"
              placeholder="Contoh: Ibu Sri Wahyuni, S.Pd."
              class="w-full min-h-11 px-3 py-2 bg-canvas border border-neutral-900 rounded-md text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <label
                for="teacher-username"
                class="block font-mono text-xs font-semibold uppercase text-neutral-900"
              >
                Username *
              </label>
              <input
                id="teacher-username"
                v-model="newTeacherForm.username"
                type="text"
                required
                :disabled="creating"
                placeholder="sri_wahyuni_bk"
                class="w-full min-h-11 px-3 py-2 bg-canvas border border-neutral-900 rounded-md text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div class="space-y-1">
              <label
                for="teacher-role"
                class="block font-mono text-xs font-semibold uppercase text-neutral-900"
              >
                Peran Akun *
              </label>
              <select
                id="teacher-role"
                v-model="newTeacherForm.targetRole"
                :disabled="creating"
                class="w-full min-h-11 px-3 py-2 bg-canvas border border-neutral-900 rounded-md text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              >
                <option
                  v-for="opt in creationRoleOptions"
                  :key="opt.code"
                  :value="opt.code"
                >
                  {{ opt.label }}
                </option>
              </select>
            </div>
          </div>

          <div class="space-y-1">
            <label
              for="teacher-email"
              class="block font-mono text-xs font-semibold uppercase text-neutral-900"
            >
              Email Sekolah / Aktif *
            </label>
            <input
              id="teacher-email"
              v-model="newTeacherForm.email"
              type="email"
              required
              :disabled="creating"
              placeholder="guru.bk@sekolah.sch.id"
              class="w-full min-h-11 px-3 py-2 bg-canvas border border-neutral-900 rounded-md text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <div class="space-y-1">
            <label
              for="teacher-password"
              class="block font-mono text-xs font-semibold uppercase text-neutral-900"
            >
              Password Sementara *
            </label>
            <input
              id="teacher-password"
              v-model="newTeacherForm.password"
              type="password"
              minlength="6"
              required
              :disabled="creating"
              placeholder="Minimal 6 karakter"
              class="w-full min-h-11 px-3 py-2 bg-canvas border border-neutral-900 rounded-md text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <button
            type="submit"
            :disabled="creating"
            class="w-full min-h-11 px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white border border-neutral-900 rounded-md text-sm font-medium shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Icon
              :name="creating ? 'lucide:loader-2' : 'lucide:user-plus'"
              :class="['w-4 h-4 shrink-0', creating ? 'animate-spin' : '']"
            />
            <span>
              {{ creating ? "Membuat Akun..." : "Buat Akun Guru BK" }}
            </span>
          </button>
        </form>
      </section>

      <!-- RIGHT COLUMN: Active Staff List & Promote Existing Account -->
      <div class="lg:col-span-7 space-y-6">
        <!-- Active Staff List -->
        <section
          class="bg-white border border-neutral-900 rounded-md p-5 shadow-brutal-sm space-y-4"
        >
          <div
            class="flex items-center justify-between gap-2 border-b border-neutral-300 pb-3"
          >
            <div>
              <h2 class="text-base font-semibold text-neutral-900">
                Daftar Akun Guru BK &amp; Pengelola Aktif
              </h2>
              <p class="text-xs text-neutral-600">
                Total {{ staffList.length }} akun non-siswa aktif.
              </p>
            </div>
            <button
              type="button"
              :disabled="loading"
              class="min-h-9 px-3 py-1.5 bg-white hover:bg-subtle border border-neutral-900 rounded font-mono text-xs uppercase"
              @click="fetchTeachersData"
            >
              Refresh
            </button>
          </div>

          <div v-if="loading" class="space-y-2.5">
            <div
              v-for="n in 3"
              :key="n"
              class="h-16 bg-subtle border border-neutral-900 rounded-md animate-pulse"
            />
          </div>

          <div
            v-else-if="staffList.length === 0"
            class="text-sm text-neutral-600 py-4 text-center"
          >
            Belum ada akun Guru BK terdaftar.
          </div>

          <ul v-else class="space-y-2.5">
            <li
              v-for="member in staffList"
              :key="member.id"
              class="p-3.5 bg-canvas border border-neutral-900 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div class="min-w-0 space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <p class="text-sm font-semibold text-neutral-900">
                    {{ member.full_name }}
                  </p>
                  <span
                    :class="[
                      'px-2 py-0.5 border rounded-sm font-mono text-xs font-semibold uppercase',
                      getRoleBadgeClasses(member.role_code),
                    ]"
                  >
                    {{ getRoleDisplayName(member.role_code) }}
                  </span>
                </div>
                <p class="font-mono text-xs text-neutral-500">
                  @{{ member.username || "-" }} • Terdaftar
                  {{ formatDate(member.created_at) }}
                </p>
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <span
                  v-if="member.is_self"
                  class="px-2.5 py-1 bg-white border border-neutral-400 rounded-sm font-mono text-xs text-neutral-600 uppercase"
                >
                  AKUN ANDA
                </span>

                <select
                  v-else-if="member.can_modify"
                  :value="member.role_code"
                  :disabled="updatingUserId === member.id"
                  aria-label="Ubah peran akun"
                  class="min-h-10 px-2.5 py-1.5 bg-white border border-neutral-900 rounded-md font-mono text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                  @change="
                    handleChangeUserRole(
                      member,
                      ($event.target as HTMLSelectElement).value as UserRoleCode,
                    )
                  "
                >
                  <option
                    v-for="roleOpt in assignableRoles"
                    :key="roleOpt"
                    :value="roleOpt"
                  >
                    {{ getRoleDisplayName(roleOpt) }}
                  </option>
                </select>

                <span
                  v-else
                  class="px-2.5 py-1 bg-subtle border border-neutral-400 rounded-sm font-mono text-xs text-neutral-500 uppercase"
                >
                  DILINDUNGI
                </span>
              </div>
            </li>
          </ul>
        </section>

        <!-- Promote Existing Registered Account -->
        <section
          class="bg-white border border-neutral-900 rounded-md p-5 shadow-brutal-sm space-y-4"
        >
          <div class="border-b border-neutral-300 pb-3 space-y-1">
            <h2 class="text-base font-semibold text-neutral-900">
              Promosikan Akun Terdaftar Menjadi Guru BK
            </h2>
            <p class="text-xs text-neutral-600">
              Jika guru sudah mendaftar akun terlebih dahulu, Anda dapat langsung
              menetapkan perannya menjadi Guru BK tanpa membuat akun ulang.
            </p>
          </div>

          <div class="relative flex items-center">
            <Icon
              name="lucide:search"
              class="w-4 h-4 text-neutral-500 absolute left-3.5 pointer-events-none"
            />
            <input
              v-model="studentSearch"
              type="text"
              placeholder="Cari nama atau username akun terdaftar..."
              class="w-full min-h-11 pl-10 pr-3.5 py-2 bg-canvas border border-neutral-900 rounded-md text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <div
            v-if="filteredStudents.length === 0"
            class="text-xs text-neutral-500 py-3 text-center"
          >
            Tidak ada akun siswa yang cocok dengan pencarian.
          </div>

          <ul v-else class="space-y-2 max-h-80 overflow-y-auto pr-1">
            <li
              v-for="candidate in filteredStudents"
              :key="candidate.id"
              class="p-3 bg-canvas border border-neutral-900 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            >
              <div class="min-w-0">
                <p class="text-sm font-medium text-neutral-900 truncate">
                  {{ candidate.full_name }}
                </p>
                <p class="font-mono text-xs text-neutral-500 truncate">
                  @{{ candidate.username || "-" }} • Saat ini: Siswa
                </p>
              </div>

              <button
                type="button"
                :disabled="updatingUserId === candidate.id"
                class="min-h-10 px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-950 border border-neutral-900 rounded-md font-mono text-xs font-semibold uppercase shadow-brutal-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all shrink-0 disabled:opacity-50"
                @click="handleChangeUserRole(candidate, 'teacher')"
              >
                {{
                  updatingUserId === candidate.id
                    ? "Memproses..."
                    : "Jadikan Guru BK"
                }}
              </button>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </div>
</template>
