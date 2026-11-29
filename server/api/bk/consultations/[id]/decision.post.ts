import type { Database } from '~/types/database.types'
import { requireRole, BK_STAFF_ROLES } from '../../../../utils/auth'
import { getSupabaseClient, validateRouteUUID } from '../../../../utils/supabaseServer'

export default defineEventHandler(async (event) => {
  const { userId } = await requireRole(event, BK_STAFF_ROLES)
  const consultationId = validateRouteUUID(event, 'id')
  const client = await getSupabaseClient(event)

  const z = useZod()
  const schema = z.object({
    decisionType: z.enum([
      'verify_ai',
      'correct_advice',
      'takeover',
      'close',
      'send_message',
    ]),
    officialNote: z.string().trim().max(4000).optional().default(''),
    priorityOverride: z.enum(['low', 'medium', 'high']).optional(),
    categoryTag: z.string().trim().max(50).optional(),
  })

  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      message: 'Payload keputusan Guru BK tidak valid.',
    })
  }

  const { decisionType, officialNote, priorityOverride, categoryTag } = parsed.data

  if (
    (decisionType === 'correct_advice' || decisionType === 'send_message') &&
    !officialNote
  ) {
    throw createError({
      statusCode: 400,
      message:
        decisionType === 'correct_advice'
          ? 'Catatan resmi koreksi wajib diisi saat mengoreksi saran AI.'
          : 'Isi pesan balasan resmi Guru BK tidak boleh kosong.',
    })
  }

  // Ensure consultation exists and is active (not soft-deleted)
  const { data: existing, error: fetchErr } = await client
    .from('career_consultations')
    .select('id, status, urgency, topic_category, is_ai_paused')
    .eq('id', consultationId)
    .is('deleted_at', null)
    .maybeSingle()

  if (fetchErr || !existing) {
    throw createError({
      statusCode: 404,
      message: 'Sesi konsultasi tidak ditemukan.',
    })
  }

  // Handle live BK message during takeover without creating a duplicate formal decision row
  if (decisionType === 'send_message') {
    const { data: insertedMsg, error: msgErr } = await client
      .from('consultation_messages')
      .insert({
        consultation_id: consultationId,
        role: 'guru_bk',
        content: officialNote,
        sender_id: userId,
        is_temporary_advice: false,
        verification_status: 'verified',
        created_by: userId,
      })
      .select(
        'id, role, content, sender_id, is_temporary_advice, verification_status, created_at',
      )
      .single()

    if (msgErr || !insertedMsg) {
      throw createError({
        statusCode: 500,
        message: `Gagal mengirim pesan resmi Guru BK: ${msgErr?.message || 'unknown error'}`,
      })
    }

    await client
      .from('career_consultations')
      .update({
        assigned_bk_id: userId,
        updated_by: userId,
      })
      .eq('id', consultationId)
      .is('deleted_at', null)

    return {
      consultation: existing,
      message: insertedMsg,
      decision: null,
    }
  }

  // Determine next consultation state for formal decisions
  const updatePayload: Database['public']['Tables']['career_consultations']['Update'] =
    {
      assigned_bk_id: userId,
      updated_by: userId,
    }

  if (priorityOverride) {
    updatePayload.urgency = priorityOverride
  }
  if (categoryTag) {
    updatePayload.topic_category = categoryTag
  }

  if (decisionType === 'verify_ai' || decisionType === 'correct_advice') {
    updatePayload.status = 'verified_bk'
    updatePayload.is_ai_paused = false
  } else if (decisionType === 'takeover') {
    updatePayload.status = 'bk_takeover'
    updatePayload.is_ai_paused = true
  } else if (decisionType === 'close') {
    updatePayload.status = 'completed'
    updatePayload.is_ai_paused = true
  }

  const { data: updatedConsultation, error: updateErr } = await client
    .from('career_consultations')
    .update(updatePayload)
    .eq('id', consultationId)
    .is('deleted_at', null)
    .select(
      'id, status, urgency, topic_category, is_ai_paused, assigned_bk_id, updated_at',
    )
    .single()

  if (updateErr || !updatedConsultation) {
    throw createError({
      statusCode: 500,
      message: `Gagal memperbarui status sesi konsultasi: ${updateErr?.message || 'unknown error'}`,
    })
  }

  // Record audit trail in public.bk_decisions
  const { data: insertedDecision, error: decisionErr } = await client
    .from('bk_decisions')
    .insert({
      consultation_id: consultationId,
      bk_user_id: userId,
      decision_type: decisionType,
      priority_override: priorityOverride || null,
      category_tag: categoryTag || null,
      official_note: officialNote || null,
      created_by: userId,
    })
    .select(
      'id, bk_user_id, decision_type, priority_override, category_tag, official_note, created_at',
    )
    .single()

  if (decisionErr) {
    throw createError({
      statusCode: 500,
      message: `Gagal mencatat keputusan di bk_decisions: ${decisionErr.message}`,
    })
  }

  // Insert official Guru BK message into consultation_messages when note provided (or default confirmation on verify_ai)
  const messageContent =
    officialNote ||
    (decisionType === 'verify_ai'
      ? 'Guru BK telah meninjau dan memverifikasi saran awal pada sesi ini. Silakan hubungi ruang BK sekolah jika membutuhkan pendampingan tatap muka.'
      : decisionType === 'takeover'
        ? 'Halo, sesi ini sekarang diambil alih langsung oleh Guru BK sekolahmu. Silakan lanjutkan ceritamu di sini.'
        : '')

  let insertedMessage = null
  if (messageContent) {
    const verificationStatus =
      decisionType === 'correct_advice' ? 'corrected' : 'verified'

    const { data: msgData, error: msgErr } = await client
      .from('consultation_messages')
      .insert({
        consultation_id: consultationId,
        role: 'guru_bk',
        content: messageContent,
        sender_id: userId,
        is_temporary_advice: false,
        verification_status: verificationStatus,
        created_by: userId,
      })
      .select(
        'id, role, content, sender_id, is_temporary_advice, verification_status, created_at',
      )
      .single()

    if (msgErr) {
      console.error('[BK Decision] Failed to insert official BK message:', msgErr.message)
    } else {
      insertedMessage = msgData
    }
  }

  return {
    consultation: updatedConsultation,
    decision: insertedDecision,
    message: insertedMessage,
  }
})
