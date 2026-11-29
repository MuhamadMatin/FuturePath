export default defineEventHandler(async (event) => {
  const userId = await getUserIdFromEvent(event)
  const client = await getSupabaseClient(event)

  const { data, error } = await client
    .from('interview_simulations')
    .select('id, target_role, difficulty, final_score, created_at, updated_at')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (error) {
    throw createError({ statusCode: 500, message: 'Failed to fetch interviews' })
  }

  return data || []
})
