export default defineEventHandler(async (event) => {
  const userId = await getUserIdFromEvent(event)
  const client = await getSupabaseClient(event)
  const id = validateRouteUUID(event, 'id')

  // Fetch simulation (user_id check ensures ownership + soft delete filter)
  const { data: simulation, error: simError } = await client
    .from('interview_simulations')
    .select('id, target_role, difficulty, final_score, ai_feedback, created_at')
    .eq('id', id)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .single()

  if (simError || !simulation) {
    throw createError({ statusCode: 404, message: 'Interview simulation not found' })
  }

  // Fetch all interview messages
  const { data: messages, error: msgError } = await client
    .from('interview_messages')
    .select('id, role, content, created_at')
    .eq('interview_id', id)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })

  if (msgError) {
    throw createError({ statusCode: 500, message: 'Failed to fetch messages' })
  }

  // Fetch normalized evaluation result from result_interview + detail_result_interview (migration 004)
  const { data: latestResult } = await client
    .from('result_interview')
    .select('id, overall_score, summary_feedback, created_at')
    .eq('interview_id', id)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  let detailResults: Array<{
    id: string
    question_text: string
    user_answer: string
    score: number
    specific_feedback: string | null
    created_at: string
  }> = []

  if (latestResult) {
    const { data: details } = await client
      .from('detail_result_interview')
      .select('id, question_text, user_answer, score, specific_feedback, created_at')
      .eq('result_interview_id', latestResult.id)
      .is('deleted_at', null)
      .order('created_at', { ascending: true })

    detailResults = details || []
  }

  // Hydrate unified response format compatible with existing history detail pages
  const hydratedFeedback =
    latestResult && detailResults.length > 0
      ? {
          summary: latestResult.summary_feedback,
          feedback: detailResults.map((item) => ({
            question: item.question_text,
            score: item.score,
            comment: item.specific_feedback || '',
          })),
        }
      : simulation.ai_feedback

  const existingMessages = messages || []
  const hasUserMessages = existingMessages.some((m) => m.role === 'user')
  const hydratedMessages =
    hasUserMessages || detailResults.length === 0
      ? existingMessages
      : [
          ...existingMessages,
          ...detailResults.map((item) => ({
            id: `detail-user-${item.id}`,
            role: 'user',
            content: item.user_answer,
            created_at: item.created_at,
          })),
        ]

  return {
    ...simulation,
    final_score: latestResult?.overall_score ?? simulation.final_score,
    ai_feedback: hydratedFeedback,
    messages: hydratedMessages,
    result_interview: latestResult || null,
    detail_result_interview: detailResults,
  }
})
