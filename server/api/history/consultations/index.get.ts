export default defineEventHandler(async (event) => {
  const userId = await getUserIdFromEvent(event)
  const client = await getSupabaseClient(event)

  const { data, error } = await client
    .from('career_consultations')
    .select(`
      id,
      title,
      status,
      created_at,
      updated_at,
      consultation_messages (
        content,
        role,
        created_at
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1, { referencedTable: 'consultation_messages' })

  if (error) {
    throw createError({ statusCode: 500, message: 'Failed to fetch consultations' })
  }

  // Format response with first message snippet
  const consultations = (data || []).map((c: any) => ({
    id: c.id,
    title: c.title,
    status: c.status,
    created_at: c.created_at,
    updated_at: c.updated_at,
    snippet: c.consultation_messages?.[0]?.content?.substring(0, 100) || '',
    message_count: c.consultation_messages?.length || 0,
  }))

  return consultations
})
