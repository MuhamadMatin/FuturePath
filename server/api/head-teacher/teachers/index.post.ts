import type { UserRoleCode } from '~/types/database.types'
import { requireRole, TEACHER_MANAGER_ROLES } from '../../../utils/auth'
import { useSupabaseServiceRoleClient } from '../../../utils/supabaseServer'

export default defineEventHandler(async (event) => {
  const { userId: callerId, role: callerRole } = await requireRole(
    event,
    TEACHER_MANAGER_ROLES,
  )

  const z = useZod()
  const schema = z.object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Nama lengkap minimal 2 karakter.')
      .max(150, 'Nama lengkap maksimal 150 karakter.'),
    username: z
      .string()
      .trim()
      .min(3, 'Username minimal 3 karakter.')
      .max(60, 'Username maksimal 60 karakter.')
      .regex(
        /^[a-zA-Z0-9._-]+$/,
        'Username hanya boleh mengandung huruf, angka, titik, garis bawah, atau tanda hubung.',
      ),
    email: z.string().trim().email('Format email tidak valid.'),
    password: z
      .string()
      .min(6, 'Password sementara minimal 6 karakter.')
      .max(128, 'Password terlalu panjang.'),
    targetRole: z
      .enum(['teacher', 'head_teacher', 'admin'])
      .optional()
      .default('teacher'),
  })

  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message
    throw createError({
      statusCode: 400,
      message: firstIssue || 'Data pembuatan akun Guru BK tidak valid.',
    })
  }

  const { fullName, username, email, password, targetRole } = parsed.data

  // Enforce creation permissions per caller role
  const allowedCreationTargets: Record<UserRoleCode, UserRoleCode[]> = {
    student: [],
    teacher: [],
    head_teacher: ['teacher'],
    admin: ['teacher', 'head_teacher'],
    super_admin: ['teacher', 'head_teacher', 'admin'],
  }

  if (!allowedCreationTargets[callerRole].includes(targetRole)) {
    throw createError({
      statusCode: 403,
      message: `Peran Anda (${callerRole}) tidak berwenang membuat akun dengan role ${targetRole}.`,
    })
  }

  const serviceClient = useSupabaseServiceRoleClient()

  // 1. Lookup target role row
  const { data: roleRow, error: roleErr } = await serviceClient
    .from('roles')
    .select('id, code, name')
    .eq('code', targetRole)
    .is('deleted_at', null)
    .maybeSingle()

  if (roleErr || !roleRow) {
    throw createError({
      statusCode: 500,
      message: `Master role "${targetRole}" belum tersedia di tabel public.roles. Pastikan migrasi 005 & 006 sudah dijalankan.`,
    })
  }

  // 2. Check duplicate username cleanly before creating Auth user
  const { data: existingUsername } = await serviceClient
    .from('users')
    .select('id')
    .eq('username', username)
    .is('deleted_at', null)
    .maybeSingle()

  if (existingUsername) {
    throw createError({
      statusCode: 409,
      message: `Username "${username}" sudah digunakan. Pilih username lain.`,
    })
  }

  // 3. Create Supabase Auth account via Admin API (email auto-confirmed)
  const { data: authCreated, error: authErr } =
    await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        username,
      },
    })

  if (authErr || !authCreated?.user) {
    const rawMsg = authErr?.message || 'Gagal membuat akun autentikasi.'
    const friendlyMsg = rawMsg.toLowerCase().includes('already')
      ? 'Email tersebut sudah terdaftar. Gunakan fitur ubah peran pada daftar akun yang sudah ada.'
      : rawMsg
    throw createError({
      statusCode: 400,
      message: friendlyMsg,
    })
  }

  const newUserId = authCreated.user.id

  // 4. Immediately assign target role (`teacher` / `head_teacher` / `admin`) on public.users
  const { error: upsertErr } = await serviceClient.from('users').upsert(
    {
      id: newUserId,
      full_name: fullName,
      username,
      auth_provider: 'email',
      role_id: roleRow.id,
      created_by: callerId,
      updated_by: callerId,
    },
    { onConflict: 'id' },
  )

  if (upsertErr) {
    // Rollback auth user so no orphan account remains
    await serviceClient.auth.admin.deleteUser(newUserId).catch(() => {})
    throw createError({
      statusCode: 500,
      message: `Gagal menetapkan role pada profil baru: ${upsertErr.message}`,
    })
  }

  return {
    id: newUserId,
    full_name: fullName,
    username,
    email,
    role_code: roleRow.code,
    role_name: roleRow.name,
  }
})
