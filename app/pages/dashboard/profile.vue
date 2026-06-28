<template>
  <div class="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6 animate-fade-in">
    <div class="col-span-1 md:col-span-4 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-1">Profil Saya</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">Kelola informasi pribadi dan keahlianmu</p>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loadingProfile" class="col-span-1 md:col-span-4 space-y-4">
      <BentoCard>
        <div class="flex flex-col items-center gap-4">
          <div class="w-20 h-20 rounded-full bg-slate-200 dark:bg-dark-hover animate-pulse" />
          <div class="w-40 h-4 bg-slate-200 dark:bg-dark-hover rounded animate-pulse" />
          <div class="w-56 h-3 bg-slate-200 dark:bg-dark-hover rounded animate-pulse" />
        </div>
      </BentoCard>
    </div>

    <template v-else>
      <!-- Account Info (Read-only) -->
      <BentoCard class="col-span-1 md:col-span-4">
        <div class="flex items-center gap-5">
          <div class="w-16 h-16 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/20 overflow-hidden ring-4 ring-white dark:ring-dark-border shrink-0">
            <img v-if="userAvatar" :src="userAvatar" :alt="form.full_name" class="w-full h-full object-cover" />
            <span v-else class="text-xl font-bold text-white">{{ userInitial }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <h2 class="text-lg font-bold text-slate-900 dark:text-white truncate">{{ form.username || form.full_name || 'Pengguna' }}</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 truncate">{{ userEmail }}</p>
            <span class="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 text-xs font-semibold border border-sky-100 dark:border-sky-900">
              <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.745 3.745 0 011.043 3.296A3.745 3.745 0 0121 12z" /></svg>
              Terverifikasi
            </span>
          </div>
        </div>
      </BentoCard>

      <!-- Editable Form -->
      <form @submit.prevent="saveProfile" class="col-span-1 md:col-span-4 grid grid-cols-1 md:grid-cols-4 gap-6">
        <!-- Basic Info -->
        <BentoCard class="col-span-1 md:col-span-2">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white mb-5 flex items-center gap-2">
            <svg class="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
            Informasi Pribadi
          </h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Username</label>
              <input
                v-model="form.username"
                type="text"
                class="w-full px-4 py-3 rounded-xl bg-white dark:bg-dark-card border-2 border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 focus:ring-4 focus:ring-sky-100 dark:focus:ring-sky-900/40 transition-all duration-200"
                placeholder="Username unik kamu"
              />
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Nama Lengkap</label>
              <input
                v-model="form.full_name"
                type="text"
                class="w-full px-4 py-3 rounded-xl bg-white dark:bg-dark-card border-2 border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 focus:ring-4 focus:ring-sky-100 dark:focus:ring-sky-900/40 transition-all duration-200"
                placeholder="Nama lengkap kamu"
              />
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Tanggal Lahir</label>
              <input
                v-model="form.birth_date"
                type="date"
                class="w-full px-4 py-3 rounded-xl bg-white dark:bg-dark-card border-2 border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 focus:ring-4 focus:ring-sky-100 dark:focus:ring-sky-900/40 transition-all duration-200"
              />
            </div>
          </div>
        </BentoCard>

        <!-- Skills -->
        <BentoCard class="col-span-1 md:col-span-2">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white mb-5 flex items-center gap-2">
            <svg class="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
            Keahlian
          </h3>
          <div class="space-y-5">
            <UiMultiSelect
              v-model="selectedHardSkills"
              :options="hardSkillOptions"
              label="Hard Skills"
              placeholder="Cari hard skill (misal: Laravel, Vue.js...)"
            />
            <UiMultiSelect
              v-model="selectedSoftSkills"
              :options="softSkillOptions"
              label="Soft Skills"
              placeholder="Cari soft skill (misal: Komunikasi, Kepemimpinan...)"
            />
          </div>
        </BentoCard>

        <!-- Education -->
        <BentoCard class="col-span-1 md:col-span-4">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white mb-5 flex items-center gap-2">
            <svg class="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.636 50.636 0 00-2.658-.813A59.906 59.906 0 0112 3.493a59.903 59.903 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" /></svg>
            Pendidikan
          </h3>

          <div class="space-y-4">
            <div
              v-for="(edu, index) in form.educations"
              :key="index"
              class="p-4 rounded-xl border-2 border-slate-100 dark:border-dark-border bg-slate-50/50 dark:bg-dark-hover/30 space-y-3"
            >
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Pendidikan {{ index + 1 }}</span>
                <button
                  type="button"
                  class="p-1 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  @click="removeEducation(index)"
                >
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                </button>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Institusi</label>
                <select
                  v-model="edu.institution_id"
                  class="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-dark-card border-2 border-slate-200 dark:border-dark-border text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 focus:ring-4 focus:ring-sky-100 dark:focus:ring-sky-900/40 transition-all duration-200"
                >
                  <option value="" disabled>Pilih institusi...</option>
                  <optgroup v-for="group in institutionGroups" :key="group.type" :label="group.type">
                    <option v-for="inst in group.items" :key="inst.id" :value="inst.id">{{ inst.name }}</option>
                  </optgroup>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Jurusan</label>
                <input
                  v-model="edu.major"
                  type="text"
                  class="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-dark-card border-2 border-slate-200 dark:border-dark-border text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 focus:ring-4 focus:ring-sky-100 dark:focus:ring-sky-900/40 transition-all duration-200"
                  placeholder="Contoh: Rekayasa Perangkat Lunak"
                />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Tahun Masuk</label>
                  <input
                    v-model.number="edu.start_year"
                    type="number"
                    min="2000"
                    max="2030"
                    class="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-dark-card border-2 border-slate-200 dark:border-dark-border text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 focus:ring-4 focus:ring-sky-100 dark:focus:ring-sky-900/40 transition-all duration-200"
                    placeholder="2023"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Tahun Lulus</label>
                  <input
                    v-model.number="edu.end_year"
                    type="number"
                    min="2000"
                    max="2035"
                    class="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-dark-card border-2 border-slate-200 dark:border-dark-border text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 focus:ring-4 focus:ring-sky-100 dark:focus:ring-sky-900/40 transition-all duration-200"
                    placeholder="2026"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              class="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-slate-200 dark:border-dark-border text-sm font-medium text-slate-500 dark:text-slate-400 hover:border-sky-300 hover:text-sky-600 dark:hover:border-sky-800 dark:hover:text-sky-400 transition-all duration-200"
              @click="addEducation"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
              Tambah Pendidikan
            </button>
          </div>
        </BentoCard>

        <!-- Save Button -->
        <div class="flex justify-end">
          <button
            type="submit"
            :disabled="saving"
            class="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-sky-500 to-blue-600 shadow-lg shadow-sky-500/25 hover:shadow-xl hover:shadow-sky-500/30 hover:from-sky-600 hover:to-blue-700 active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg v-if="saving" class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" /><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
            <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
            {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
          </button>
        </div>
      </form>

      <!-- Error Toast -->
      <Transition
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="opacity-0 translate-y-4"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 translate-y-4"
      >
        <div v-if="errorMsg" class="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 bg-red-500 text-white rounded-xl shadow-lg shadow-red-500/30 font-medium text-sm max-w-sm">
          <svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>
          {{ errorMsg }}
        </div>
      </Transition>

      <!-- Success Toast -->
      <Transition
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="opacity-0 translate-y-4"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 translate-y-4"
      >
        <div v-if="showSuccess" class="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-500/30 font-medium text-sm">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Profil berhasil diperbarui!
        </div>
      </Transition>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { MultiSelectOption } from '~/components/ui/MultiSelect.vue'
import type { Database } from '~/types/database.types'

definePageMeta({ layout: 'dashboard', middleware: ['auth'] })
useSeoMeta({
  title: 'Profil Saya - FuturePath',
  description: 'Atur data diri, latar belakang pendidikan SMA/SMK, dan informasi profil kamu biar rekomendasi karir dari FuturePath makin akurat.',
})

const supabase = useSupabaseClient<Database>()
const user = useSupabaseUser()
const userEmail = computed(() => user.value?.email || '-')
const userAvatar = computed(() => user.value?.user_metadata?.avatar_url || '')
const userInitial = computed(() => (form.full_name || 'P').charAt(0).toUpperCase())

const loadingProfile = ref(true)
const saving = ref(false)
const showSuccess = ref(false)
const errorMsg = ref('')

interface EducationEntry {
  institution_id: string
  major: string
  start_year: number | null
  end_year: number | null
}

const form = reactive({
  username: '',
  full_name: '',
  birth_date: '',
  educations: [] as EducationEntry[],
})

const selectedHardSkills = ref<MultiSelectOption[]>([])
const selectedSoftSkills = ref<MultiSelectOption[]>([])

// Options loaded directly from Supabase (no server API needed)
const allSkills = ref<any[]>([])
const allInstitutions = ref<any[]>([])

const hardSkillOptions = computed<MultiSelectOption[]>(() =>
  allSkills.value
    .filter((s: any) => s.category?.name === 'Hard Skill')
    .map((s: any) => ({ id: s.id, name: s.name, category: s.category?.name }))
)

const softSkillOptions = computed<MultiSelectOption[]>(() =>
  allSkills.value
    .filter((s: any) => s.category?.name === 'Soft Skill')
    .map((s: any) => ({ id: s.id, name: s.name, category: s.category?.name }))
)

const institutionGroups = computed(() => {
  const groups: Record<string, { id: string; name: string }[]> = {}
  for (const inst of allInstitutions.value) {
    if (!groups[inst.type]) groups[inst.type] = []
    groups[inst.type].push({ id: inst.id, name: inst.name })
  }
  return Object.entries(groups).map(([type, items]) => ({ type, items }))
})

// UUID validation helper — prevents "invalid input syntax for type uuid" errors
function isValidUUID(val: unknown): val is string {
  if (typeof val !== 'string' || !val) return false
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val)
}

function addEducation() {
  form.educations.push({
    institution_id: '',
    major: '',
    start_year: null,
    end_year: null,
  })
}

function removeEducation(index: number) {
  form.educations.splice(index, 1)
}

async function loadProfile() {
  loadingProfile.value = true
  try {
    // Fetch master data directly from Supabase client (public read-only data)
    // This eliminates the need for /api/profile/skills and /api/profile/institutions
    // which were failing with "Supabase server configuration missing"
    const [skillsResult, institutionsResult] = await Promise.all([
      supabase
        .from('skills')
        .select(`
          id,
          name,
          category:skill_categories (
            id,
            name
          )
        `)
        .is('deleted_at', null)
        .order('name'),
      supabase
        .from('institutions')
        .select('id, name, type')
        .is('deleted_at', null)
        .order('type')
        .order('name'),
    ])

    allSkills.value = skillsResult.data || []
    allInstitutions.value = institutionsResult.data || []

    if (!user.value) return

    // Fetch profile directly from Supabase
    const { data: profile } = await supabase
      .from('users')
      .select('id, full_name, username, birth_date, auth_provider, created_at')
      .eq('id', user.value.sub)
      .single()

    if (profile) {
      form.username = profile.username || user.value?.user_metadata?.username || ''
      form.full_name = profile.full_name || user.value?.user_metadata?.full_name || ''
      form.birth_date = profile.birth_date || ''
    } else {
      form.username = user.value?.user_metadata?.username || ''
      form.full_name = user.value?.user_metadata?.full_name || ''
    }

    // Fetch user skills directly
    const { data: userSkills } = await supabase
      .from('user_skills')
      .select(`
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
      `)
      .eq('user_id', user.value.sub)

    selectedHardSkills.value = (userSkills || [])
      .filter((us: any) => us.skill?.category?.name === 'Hard Skill')
      .map((us: any) => ({ id: us.skill.id, name: us.skill.name }))

    selectedSoftSkills.value = (userSkills || [])
      .filter((us: any) => us.skill?.category?.name === 'Soft Skill')
      .map((us: any) => ({ id: us.skill.id, name: us.skill.name }))

    // Fetch user educations directly
    const { data: userEducations } = await supabase
      .from('user_educations')
      .select(`
        id,
        major,
        start_year,
        end_year,
        institution:institutions (
          id,
          name,
          type
        )
      `)
      .eq('user_id', user.value.sub)

    form.educations = (userEducations || []).map((ue: any) => ({
      institution_id: ue.institution?.id || '',
      major: ue.major || '',
      start_year: ue.start_year,
      end_year: ue.end_year,
    }))
  } catch (err) {
    console.error('Failed to load profile:', err)
    form.username = user.value?.user_metadata?.username || ''
    form.full_name = user.value?.user_metadata?.full_name || ''
  } finally {
    loadingProfile.value = false
  }
}

async function saveProfile() {
  // Guard: ensure user is authenticated with valid UUID
  if (!user.value || !isValidUUID(user.value.sub)) {
    errorMsg.value = 'Sesi login tidak valid. Silakan refresh halaman dan login ulang.'
    return
  }

  saving.value = true
  errorMsg.value = ''

  try {
    const userId = user.value.sub

    // 1. Update basic profile fields
    const { error: profileError } = await supabase
      .from('users')
      .update({
        username: form.username || null,
        full_name: form.full_name,
        birth_date: form.birth_date || null,
        updated_by: userId,
      })
      .eq('id', userId)

    if (profileError) throw profileError

    // 2. Update skills: delete old, insert new
    // Filter out any skills with invalid/missing UUID
    const allSelectedSkills = [...selectedHardSkills.value, ...selectedSoftSkills.value]
      .filter((s) => isValidUUID(s.id))

    await supabase
      .from('user_skills')
      .delete()
      .eq('user_id', userId)

    if (allSelectedSkills.length > 0) {
      const skillRows = allSelectedSkills.map((s) => ({
        user_id: userId,
        skill_id: s.id,
        proficiency_level: null as string | null,
        created_by: userId,
      }))

      const { error: skillError } = await supabase
        .from('user_skills')
        .insert(skillRows)

      if (skillError) throw skillError
    }

    // 3. Update educations: delete old, insert new
    // Filter out educations with invalid institution_id
    await supabase
      .from('user_educations')
      .delete()
      .eq('user_id', userId)

    const validEducations = form.educations.filter(
      (e) => isValidUUID(e.institution_id) && e.major?.trim() && e.start_year
    )

    if (validEducations.length > 0) {
      const eduRows = validEducations.map((e) => ({
        user_id: userId,
        institution_id: e.institution_id,
        major: e.major,
        start_year: e.start_year!,
        end_year: e.end_year || null,
        created_by: userId,
      }))

      const { error: eduError } = await supabase
        .from('user_educations')
        .insert(eduRows)

      if (eduError) throw eduError
    }

    showSuccess.value = true
    setTimeout(() => { showSuccess.value = false }, 3000)
  } catch (err: any) {
    console.error('Failed to save profile:', err)
    errorMsg.value = err?.message || 'Gagal menyimpan profil. Silakan coba lagi.'
  } finally {
    saving.value = false
  }
}

onMounted(loadProfile)
</script>

