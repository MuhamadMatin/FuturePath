export default defineEventHandler(async (event) => {
  const userId = await getUserIdFromEvent(event)
  const client = await getSupabaseClient(event)
  const id = validateRouteUUID(event, 'id')

  // Fetch consultation (user_id check ensures ownership)
  const { data: consultation, error: consultError } = await client
    .from('career_consultations')
    .select('id, title, status, created_at, updated_at')
    .eq('id', id)
    .eq('user_id', userId)
    .single()

  if (consultError || !consultation) {
    throw createError({ statusCode: 404, message: 'Consultation not found' })
  }

  // Fetch all messages
  const { data: messages, error: msgError } = await client
    .from('consultation_messages')
    .select('id, role, content, created_at')
    .eq('consultation_id', id)
    .order('created_at', { ascending: true })

  if (msgError) {
    throw createError({ statusCode: 500, message: 'Failed to fetch messages' })
  }

  return {
    ...consultation,
    messages: messages || [],
  }
})
