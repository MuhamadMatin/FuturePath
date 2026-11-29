import { requireRole, STUDENT_ROLES } from '../../../utils/auth'
import { getSupabaseClient, validateRouteUUID } from '../../../utils/supabaseServer'

export default defineEventHandler(async (event) => {
  const { userId } = await requireRole(event, STUDENT_ROLES)
  const consultationId = validateRouteUUID(event, 'id')
  const client = await getSupabaseClient(event)

  // Validate optional request body via nuxt-zod
  const rawBody = await readBody(event).catch(() => ({}))
  const z = useZod()
  const bodySchema = z
    .object({
      reason: z.string().trim().max(500).optional(),
    })
    .optional()

  const parsedBody = bodySchema.safeParse(rawBody)
  if (!parsedBody.success) {
    throw createError({
      statusCode: 400,
      message: 'Payload eskalasi Guru BK tidak valid.',
    })
  }

  // Ensure session belongs to authenticated student and is not soft-deleted
  const { data: existing, error: fetchError } = await client
    .from('career_consultations')
    .select('id, status, urgency, is_ai_paused, escalated_at, ai_suggested_action')
    .eq('id', consultationId)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .maybeSingle()

  if (fetchError || !existing) {
    throw createError({
      statusCode: 404,
      message: 'Sesi konsultasi tidak ditemukan.',
    })
  }

  // Keep bk_takeover / completed intact if already handled by Guru BK
  if (existing.status === 'bk_takeover' || existing.status === 'completed') {
    return {
      id: existing.id,
      status: existing.status,
      urgency: existing.urgency,
      is_ai_paused: existing.is_ai_paused,
      escalated_at: existing.escalated_at,
      alreadyEscalated: true,
    }
  }

  const alreadyEscalated = existing.status === 'pending_bk'
  const escalatedAt = existing.escalated_at || new Date().toISOString()
  const nextUrgency = existing.urgency === 'high' ? 'high' : 'medium'
  const reasonText = parsedBody.data?.reason

  const { data: updated, error: updateError } = await client
    .from('career_consultations')
    .update({
      status: 'pending_bk',
      urgency: nextUrgency,
      escalated_at: escalatedAt,
      ai_suggested_action: reasonText
        ? `Permintaan eskalasi siswa: ${reasonText}`
        : existing.ai_suggested_action ||
          'Siswa meminta pendampingan dan validasi langsung dari Guru BK.',
      updated_by: userId,
    })
    .eq('id', consultationId)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .select('id, status, urgency, is_ai_paused, escalated_at')
    .single()

  if (updateError || !updated) {
    throw createError({
      statusCode: 500,
      message: 'Gagal menghubungkan sesi ke antrean Guru BK.',
    })
  }

  return {
    ...updated,
    alreadyEscalated,
  }
})
