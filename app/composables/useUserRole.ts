import type { Database, UserRoleCode } from '~/types/database.types'

export const VALID_USER_ROLES: readonly UserRoleCode[] = [
  'student',
  'teacher',
  'head_teacher',
  'admin',
  'super_admin',
] as const

export const STUDENT_WORKSPACE_ROLES: readonly UserRoleCode[] = [
  'student',
  'super_admin',
] as const

export const BK_WORKSPACE_ROLES: readonly UserRoleCode[] = [
  'teacher',
  'head_teacher',
  'admin',
  'super_admin',
] as const

export const TEACHER_MANAGEMENT_ROLES: readonly UserRoleCode[] = [
  'head_teacher',
  'admin',
  'super_admin',
] as const

let activeRoleFetchPromise: Promise<UserRoleCode | null> | null = null
let activeRoleFetchUserId: string | null = null

export function isValidUserRoleCode(value: unknown): value is UserRoleCode {
  return (
    typeof value === 'string' &&
    (VALID_USER_ROLES as readonly string[]).includes(value)
  )
}

function extractSupabaseUserId(userValue: unknown): string | null {
  if (typeof userValue !== 'object' || userValue === null) return null
  const record = userValue as { sub?: unknown; id?: unknown }
  if (typeof record.sub === 'string' && record.sub.length > 0) return record.sub
  if (typeof record.id === 'string' && record.id.length > 0) return record.id
  return null
}

function extractJoinedRoleCode(rawRole: unknown): UserRoleCode | null {
  if (Array.isArray(rawRole)) {
    const first = rawRole[0] as { code?: unknown } | undefined
    return isValidUserRoleCode(first?.code) ? first.code : null
  }
  if (typeof rawRole === 'object' && rawRole !== null && 'code' in rawRole) {
    const code = (rawRole as { code?: unknown }).code
    return isValidUserRoleCode(code) ? code : null
  }
  return null
}

/** Return the canonical default home route for each role. */
export function getDefaultRouteForRole(roleCode: UserRoleCode | null): string {
  if (
    roleCode === 'teacher' ||
    roleCode === 'head_teacher' ||
    roleCode === 'admin'
  ) {
    return '/bk/dashboard'
  }
  return '/dashboard'
}

/**
 * Single-Role RBAC composable for Nuxt client & SSR.
 * - `student`: Workspace siswa
 * - `teacher`: Workspace Guru BK
 * - `head_teacher`: Workspace Guru BK + Kelola Guru BK
 * - `admin`: Akun admin sekolah (seluruh fitur teacher & head_teacher)
 * - `super_admin`: Akun developer (akses penuh ke semua role & fitur)
 */
export function useUserRole() {
  const supabase = useSupabaseClient<Database>()
  const user = useSupabaseUser()

  const role = useState<UserRoleCode | null>('user-role-code', () => null)
  const loadedForUserId = useState<string | null>('user-role-uid', () => null)
  const loading = useState<boolean>('user-role-loading', () => false)

  const isStudent = computed(() => role.value === 'student')
  const isTeacher = computed(() => role.value === 'teacher')
  const isHeadTeacher = computed(() => role.value === 'head_teacher')
  const isAdmin = computed(() => role.value === 'admin')
  const isSuperAdmin = computed(() => role.value === 'super_admin')

  const canAccessStudentWorkspace = computed(
    () => role.value === 'student' || role.value === 'super_admin',
  )
  const canAccessBkWorkspace = computed(
    () =>
      role.value !== null &&
      (BK_WORKSPACE_ROLES as readonly string[]).includes(role.value),
  )
  const canManageTeachers = computed(
    () =>
      role.value !== null &&
      (TEACHER_MANAGEMENT_ROLES as readonly string[]).includes(role.value),
  )

  function clearUserRole() {
    role.value = null
    loadedForUserId.value = null
    loading.value = false
    if (import.meta.client) {
      activeRoleFetchPromise = null
      activeRoleFetchUserId = null
    }
  }

  /** Check whether current role matches any allowed role (`super_admin` always passes). */
  function hasAnyRole(allowedRoles: readonly UserRoleCode[]): boolean {
    if (!role.value) return false
    if (role.value === 'super_admin') return true
    return allowedRoles.includes(role.value)
  }

  /** Fetch and cache the logged-in user's role code from `public.users` + `public.roles`. */
  async function fetchUserRole(force = false): Promise<UserRoleCode | null> {
    const userId = extractSupabaseUserId(user.value)
    if (!userId) {
      clearUserRole()
      return null
    }

    // Fast path: return cached role for the same authenticated user
    if (!force && role.value && loadedForUserId.value === userId) {
      return role.value
    }

    // Deduplicate concurrent fetches on the client
    if (
      import.meta.client &&
      !force &&
      activeRoleFetchPromise &&
      activeRoleFetchUserId === userId
    ) {
      return activeRoleFetchPromise
    }

    const executeFetch = async (): Promise<UserRoleCode | null> => {
      loading.value = true
      try {
        const { data, error } = await supabase
          .from('users')
          .select('role:roles(code)')
          .eq('id', userId)
          .is('deleted_at', null)
          .maybeSingle()

        if (error) {
          console.warn(
            '[useUserRole] Gagal membaca role pengguna (pastikan migrasi 005 & 006 sudah dijalankan):',
            error.message,
          )
          role.value = 'student'
          loadedForUserId.value = userId
          return role.value
        }

        const resolvedRole = extractJoinedRoleCode(data?.role) ?? 'student'
        role.value = resolvedRole
        loadedForUserId.value = userId
        return resolvedRole
      } catch (err: unknown) {
        console.warn('[useUserRole] Error memuat role pengguna:', err)
        role.value = 'student'
        loadedForUserId.value = userId
        return role.value
      } finally {
        loading.value = false
        if (import.meta.client && activeRoleFetchUserId === userId) {
          activeRoleFetchPromise = null
          activeRoleFetchUserId = null
        }
      }
    }

    const promise = executeFetch()
    if (import.meta.client) {
      activeRoleFetchPromise = promise
      activeRoleFetchUserId = userId
    }
    return promise
  }

  /** Resolve role and return the user's home dashboard path. */
  async function resolveHomeRoute(force = false): Promise<string> {
    const resolvedRole = await fetchUserRole(force)
    return getDefaultRouteForRole(resolvedRole)
  }

  return {
    role,
    loading,
    isStudent,
    isTeacher,
    isHeadTeacher,
    isAdmin,
    isSuperAdmin,
    canAccessStudentWorkspace,
    canAccessBkWorkspace,
    canManageTeachers,
    hasAnyRole,
    fetchUserRole,
    clearUserRole,
    resolveHomeRoute,
    getDefaultRouteForRole,
  }
}
