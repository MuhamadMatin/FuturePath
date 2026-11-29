/** GET /api/history/consultations/resume?type=career|education|curhat */
export default defineEventHandler(async (event) => {
  const userId = await getUserIdFromEvent(event)
  const client = await getSupabaseClient(event)
  const query = getQuery(event)
  const type = String(query.type || 'career')

  const sessionTypeMap: Record<string, string> = {
    career: 'karir',
    karir: 'karir',
    education: 'pendidikan',
    pendidikan: 'pendidikan',
    curhat: 'curhat',
  }
  const sessionType = sessionTypeMap[type] || 'karir'

  const { data: consultations, error: consultError } = await client
    .from('career_consultations')
    .select('id, title, status, session_type, urgency, is_ai_paused, escalated_at, created_at')
    .eq('user_id', userId)
    .eq('session_type', sessionType)
    .neq('status', 'completed')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(1)

  if (consultError) {
    console.error('[Resume] Failed to query consultations:', consultError.message)
    return { consultationId: null, messages: [] }
  }

  const consultation = consultations?.[0]
  if (!consultation) {
    return { consultationId: null, messages: [] }
  }

  const { data: messages, error: msgError } = await client
    .from('consultation_messages')
    .select('id, role, content, is_temporary_advice, verification_status, created_at')
    .eq('consultation_id', consultation.id)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })

  if (msgError) {
    console.error('[Resume] Failed to fetch messages:', msgError.message)
    return { consultationId: consultation.id, messages: [] }
  }

  return {
    consultationId: consultation.id,
    status: consultation.status,
    urgency: consultation.urgency,
    is_ai_paused: consultation.is_ai_paused,
    escalated_at: consultation.escalated_at,
    messages: (messages || []).map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      isTemporaryAdvice: m.is_temporary_advice,
      verificationStatus: m.verification_status,
    })),
  }
})
