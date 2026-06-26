export default defineEventHandler(async (event) => {
  const userId = await getUserIdFromEvent(event)
  const client = await getSupabaseClient(event)
  const id = validateRouteUUID(event, 'id')

  // Fetch simulation (user_id check ensures ownership)
  const { data: simulation, error: simError } = await client
    .from('interview_simulations')
    .select('id, target_role, difficulty, final_score, ai_feedback, created_at')
    .eq('id', id)
    .eq('user_id', userId)
    .single()

  if (simError || !simulation) {
    throw createError({ statusCode: 404, message: 'Interview simulation not found' })
  }

  // Fetch all messages
  const { data: messages, error: msgError } = await client
    .from('interview_messages')
    .select('id, role, content, created_at')
    .eq('interview_id', id)
    .order('created_at', { ascending: true })

  if (msgError) {
    throw createError({ statusCode: 500, message: 'Failed to fetch messages' })
  }

  return {
    ...simulation,
    messages: messages || [],
  }
})
