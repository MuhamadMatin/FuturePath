import type { UserRoleCode } from '~/types/database.types'
import { requireRole, TEACHER_MANAGER_ROLES } from '../../../../utils/auth'
import { getSupabaseClient, validateRouteUUID } from '../../../../utils/supabaseServer'

function extractRoleCode(raw: unknown): UserRoleCode | null {
  const item = Array.isArray(raw) ? raw[0] : raw
  if (typeof item === 'object' && item !== null && 'code' in item) {
    const code = (item as { code?: unknown }).code
    if (typeof code === 'string') return code as UserRoleCode
  }
  return null
}

function getAllowedRolesForCaller(callerRole: UserRoleCode): UserRoleCode[] {
  if (callerRole === 'super_admin') {
    return ['student', 'teacher', 'head_teacher', 'admin', 'super_admin']
  }
  if (callerRole === 'admin') {
    return ['student', 'teacher', 'head_teacher']
  }
  return ['student', 'teacher']
}

export default defineEventHandler(async (event) => {
  const { userId: callerId, role: callerRole } = await requireRole(
    event,
    TEACHER_MANAGER_ROLES,
  )
  const targetUserId = validateRouteUUID(event, 'id')
  const client = await getSupabaseClient(event)

  if (targetUserId === callerId) {
    throw createError({
      statusCode: 400,
      message: 'Anda tidak dapat mengubah peran akun Anda sendiri.',
    })
  }

  const z = useZod()
  const schema = z.object({
    roleCode: z.enum([
      'student',
      'teacher',
      'head_teacher',
      'admin',
      'super_admin',
    ]),
  })

  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      message: 'Kode peran tujuan tidak valid.',
    })
  }

  const targetRoleCode = parsed.data.roleCode
  const allowedRoles = getAllowedRolesForCaller(callerRole)

  if (!allowedRoles.includes(targetRoleCode)) {
    throw createError({
      statusCode: 403,
      message: `Peran Anda (${callerRole}) tidak diizinkan menetapkan role "${targetRoleCode}".`,
    })
  }

  // Fetch target user & current role
  const { data: targetUser, error: userErr } = await client
    .from('users')
    .select('id, full_name, username, role:roles(code)')
    .eq('id', targetUserId)
    .is('deleted_at', null)
    .maybeSingle()

  if (userErr || !targetUser) {
    throw createError({
      statusCode: 404,
      message: 'Akun pengguna tidak ditemukan.',
    })
  }

  const currentRoleCode = extractRoleCode(targetUser.role) || 'student'
  if (callerRole !== 'super_admin' && !allowedRoles.includes(currentRoleCode)) {
    throw createError({
      statusCode: 403,
      message: `Peran Anda (${callerRole}) tidak diizinkan mengubah akun dengan role "${currentRoleCode}".`,
    })
  }

  // Lookup target role UUID
  const { data: roleRow, error: roleErr } = await client
    .from('roles')
    .select('id, code, name')
    .eq('code', targetRoleCode)
    .is('deleted_at', null)
    .maybeSingle()

  if (roleErr || !roleRow) {
    throw createError({
      statusCode: 404,
      message: `Role "${targetRoleCode}" tidak ditemukan di database.`,
    })
  }

  const { error: updateErr } = await client
    .from('users')
    .update({
      role_id: roleRow.id,
      updated_by: callerId,
    })
    .eq('id', targetUserId)
    .is('deleted_at', null)

  if (updateErr) {
    throw createError({
      statusCode: 403,
      message: updateErr.message || 'Gagal memperbarui role pengguna.',
    })
  }

  return {
    id: targetUserId,
    full_name: targetUser.full_name,
    username: targetUser.username,
    role_code: roleRow.code,
    role_name: roleRow.name,
  }
})
