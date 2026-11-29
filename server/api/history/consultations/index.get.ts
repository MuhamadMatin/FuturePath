export default defineEventHandler(async (event) => {
  const userId = await getUserIdFromEvent(event)
  const client = await getSupabaseClient(event)

  const { data, error } = await client
    .from('career_consultations')
    .select(`
      id,
      title,
      status,
      session_type,
      urgency,
      topic_category,
      is_ai_paused,
      escalated_at,
      created_at,
      updated_at,
      consultation_messages (
        content,
        role,
        created_at
      )
    `)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(1, { referencedTable: 'consultation_messages' })

  if (error) {
    throw createError({ statusCode: 500, message: 'Failed to fetch consultations' })
  }

  const consultations = (data || []).map((c) => {
    const msgs = Array.isArray(c.consultation_messages) ? c.consultation_messages : []
    return {
      id: c.id,
      title: c.title,
      status: c.status,
      session_type: c.session_type,
      urgency: c.urgency,
      topic_category: c.topic_category,
      is_ai_paused: c.is_ai_paused,
      escalated_at: c.escalated_at,
      created_at: c.created_at,
      updated_at: c.updated_at,
      snippet: msgs[0]?.content?.substring(0, 100) || '',
      message_count: msgs.length,
    }
  })

  return consultations
})
