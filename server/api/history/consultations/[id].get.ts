export default defineEventHandler(async (event) => {
  const userId = await getUserIdFromEvent(event)
  const client = await getSupabaseClient(event)
  const id = validateRouteUUID(event, 'id')

  // Fetch consultation (user_id check ensures ownership + soft delete filter)
  const { data: consultation, error: consultError } = await client
    .from('career_consultations')
    .select(
      'id, title, status, session_type, urgency, topic_category, is_ai_paused, escalated_at, created_at, updated_at',
    )
    .eq('id', id)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .single()

  if (consultError || !consultation) {
    throw createError({ statusCode: 404, message: 'Consultation not found' })
  }

  // Fetch all messages (soft delete filtered)
  const { data: messages, error: msgError } = await client
    .from('consultation_messages')
    .select(
      'id, role, content, sender_id, is_temporary_advice, verification_status, created_at',
    )
    .eq('consultation_id', id)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })

  if (msgError) {
    throw createError({ statusCode: 500, message: 'Failed to fetch messages' })
  }

  return {
    ...consultation,
    messages: messages || [],
  }
})
