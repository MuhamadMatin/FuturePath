import type { UserRoleCode } from '~/types/database.types'
import { requireRole, TEACHER_MANAGER_ROLES } from '../../../utils/auth'
import { getSupabaseClient } from '../../../utils/supabaseServer'

function extractRoleInfo(raw: unknown): { id: string; code: string; name: string } | null {
  const item = Array.isArray(raw) ? raw[0] : raw
  if (
    typeof item === 'object' &&
    item !== null &&
    'code' in item &&
    'name' in item
  ) {
    const rec = item as { id?: string; code?: string; name?: string }
    if (typeof rec.code === 'string' && typeof rec.name === 'string') {
      return { id: rec.id || '', code: rec.code, name: rec.name }
    }
  }
  return null
}

function getAssignableRolesForCaller(callerRole: UserRoleCode): UserRoleCode[] {
  if (callerRole === 'super_admin') {
    return ['student', 'teacher', 'head_teacher', 'admin', 'super_admin']
  }
  if (callerRole === 'admin') {
    return ['student', 'teacher', 'head_teacher']
  }
  return ['student', 'teacher']
}

function getRoleRank(code: string): number {
  const ranks: Record<string, number> = {
    super_admin: 1,
    admin: 2,
    head_teacher: 3,
    teacher: 4,
    student: 5,
  }
  return ranks[code] || 99
}

export default defineEventHandler(async (event) => {
  const { userId: callerId, role: callerRole } = await requireRole(
    event,
    TEACHER_MANAGER_ROLES,
  )
  const client = await getSupabaseClient(event)

  const [rolesRes, usersRes] = await Promise.all([
    client
      .from('roles')
      .select('id, code, name, description')
      .is('deleted_at', null)
      .order('code', { ascending: true }),
    client
      .from('users')
      .select('id, full_name, username, auth_provider, created_at, role:roles(id, code, name)')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(300),
  ])

  if (usersRes.error) {
    throw createError({
      statusCode: 500,
      message: `Gagal memuat daftar akun pengguna: ${usersRes.error.message}`,
    })
  }

  const assignableRoles = getAssignableRolesForCaller(callerRole)

  const mappedUsers = (usersRes.data || []).map((u) => {
    const roleInfo = extractRoleInfo(u.role)
    const roleCode = (roleInfo?.code || 'student') as UserRoleCode
    const canModify =
      u.id !== callerId &&
      (callerRole === 'super_admin' || assignableRoles.includes(roleCode))

    return {
      id: u.id,
      full_name: u.full_name || u.username || 'Pengguna',
      username: u.username,
      auth_provider: u.auth_provider || 'email',
      created_at: u.created_at,
      role_code: roleCode,
      role_name: roleInfo?.name || 'Siswa',
      can_modify: canModify,
      is_self: u.id === callerId,
    }
  })

  const staff = mappedUsers
    .filter((u) => u.role_code !== 'student')
    .sort((a, b) => getRoleRank(a.role_code) - getRoleRank(b.role_code))

  const students = mappedUsers.filter((u) => u.role_code === 'student')

  return {
    callerRole,
    assignableRoles,
    roles: rolesRes.data || [],
    staff,
    students,
  }
})
