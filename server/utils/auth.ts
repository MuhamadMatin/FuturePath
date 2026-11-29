import type { H3Event } from 'h3'
import type { UserRoleCode } from '~/types/database.types'
import { getSupabaseClient, getUserIdFromEvent } from './supabaseServer'

export const VALID_USER_ROLES: readonly UserRoleCode[] = [
  'student',
  'teacher',
  'head_teacher',
  'admin',
  'super_admin',
] as const

export const STUDENT_ROLES: readonly UserRoleCode[] = [
  'student',
  'super_admin',
] as const

export const BK_STAFF_ROLES: readonly UserRoleCode[] = [
  'teacher',
  'head_teacher',
  'admin',
  'super_admin',
] as const

export const TEACHER_MANAGER_ROLES: readonly UserRoleCode[] = [
  'head_teacher',
  'admin',
  'super_admin',
] as const

export function isValidUserRoleCode(value: unknown): value is UserRoleCode {
  return (
    typeof value === 'string' &&
    (VALID_USER_ROLES as readonly string[]).includes(value)
  )
}

function extractRoleCodeFromJoin(rawRole: unknown): UserRoleCode | null {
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

/** Validates the user session from the request event. */
export async function requireUser(event: H3Event): Promise<string> {
  const userId = await getUserIdFromEvent(event)
  if (!userId) {
    throw createError({
      statusCode: 401,
      message: 'Unauthorized: User is not logged in',
    })
  }
  return userId
}

/** Fetch the single role code (`roles.code`) of the authenticated user. */
export async function getUserRoleCode(
  event: H3Event,
  existingUserId?: string,
): Promise<UserRoleCode> {
  const cachedRole = event.context._userRoleCode as UserRoleCode | undefined
  if (cachedRole && isValidUserRoleCode(cachedRole)) {
    return cachedRole
  }

  const userId = existingUserId || (await requireUser(event))
  const client = await getSupabaseClient(event)

  const { data, error } = await client
    .from('users')
    .select('role:roles(code)')
    .eq('id', userId)
    .is('deleted_at', null)
    .maybeSingle()

  if (error) {
    console.warn('[auth] Failed to resolve user role from DB, defaulting to student:', error.message)
    return 'student'
  }

  const resolvedRole = extractRoleCodeFromJoin(data?.role) ?? 'student'
  event.context._userRoleCode = resolvedRole
  return resolvedRole
}

/**
 * Enforce Role-Based Access Control on Nitro API routes.
 * `super_admin` always has full access to all endpoints.
 */
export async function requireRole(
  event: H3Event,
  allowedRoles: readonly UserRoleCode[],
): Promise<{ userId: string; role: UserRoleCode }> {
  const userId = await requireUser(event)
  const role = await getUserRoleCode(event, userId)

  if (role === 'super_admin' || allowedRoles.includes(role)) {
    return { userId, role }
  }

  throw createError({
    statusCode: 403,
    message: 'Akses ditolak: peran akun Anda tidak memiliki wewenang untuk mengakses fitur ini.',
  })
}
