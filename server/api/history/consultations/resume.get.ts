/** GET /api/history/consultations/resume?type=career|education */
export default defineEventHandler(async (event) => {
  const userId = await getUserIdFromEvent(event)
  const client = await getSupabaseClient(event)
  const query = getQuery(event)
  const type = (query.type as string) || 'career'

  // Build title filter based on type
  // Education consultations have titles prefixed with "[Pendidikan]"
  let consultationQuery = client
    .from('career_consultations')
    .select('id, title, status, created_at')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)

  if (type === 'education') {
    consultationQuery = consultationQuery.like('title', '[Pendidikan]%')
  } else {
    // Career consultations: titles that do NOT start with [Pendidikan]
    consultationQuery = consultationQuery.not('title', 'like', '[Pendidikan]%')
  }

  const { data: consultations, error: consultError } = await consultationQuery

  if (consultError) {
    console.error('[Resume] Failed to query consultations:', consultError.message)
    return { consultationId: null, messages: [] }
  }

  if (!consultations || consultations.length === 0) {
    return { consultationId: null, messages: [] }
  }

  const consultation = consultations[0]

  // Fetch all messages for this consultation
  const { data: messages, error: msgError } = await client
    .from('consultation_messages')
    .select('role, content, created_at')
    .eq('consultation_id', consultation.id)
    .order('created_at', { ascending: true })

  if (msgError) {
    console.error('[Resume] Failed to fetch messages:', msgError.message)
    return { consultationId: consultation.id, messages: [] }
  }

  return {
    consultationId: consultation.id,
    messages: (messages || []).map((m: any) => ({
      role: m.role,
      content: m.content,
    })),
  }
})
