import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, Json } from '~/types/database.types'

export type InterviewDifficulty = 'easy' | 'medium' | 'hard'

export interface InterviewStartPayload {
  role: string
  difficulty: InterviewDifficulty
}

export interface InterviewEvaluatePayload {
  questions: string[]
  answers: string[]
  role: string
  interviewId: string | null
}

export interface InterviewFeedbackItem {
  question: string
  score: number
  comment: string
}

export interface InterviewEvaluationResult {
  overallScore: number
  feedback: InterviewFeedbackItem[]
  summary: string
}

/** Validate POST body for starting an interview simulation using nuxt-zod. */
export function parseInterviewStartBody(body: unknown): InterviewStartPayload {
  const z = useZod()

  const schema = z.object({
    role: z.string().trim().min(1, 'Role atau target beasiswa wajib diisi'),
    difficulty: z.enum(['easy', 'medium', 'hard']),
  })

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      message: 'Role dan tingkat kesulitan (easy, medium, hard) wajib diisi dengan benar.',
    })
  }

  return parsed.data
}

/** Validate POST body for evaluating an interview simulation using nuxt-zod. */
export function parseInterviewEvaluateBody(body: unknown): InterviewEvaluatePayload {
  const z = useZod()

  const schema = z.object({
    questions: z.array(z.string().trim().min(1)).min(1, 'Daftar pertanyaan tidak boleh kosong'),
    answers: z.array(z.string()).min(1, 'Daftar jawaban tidak boleh kosong'),
    role: z.string().trim().min(1, 'Role atau target beasiswa wajib diisi'),
    interviewId: z.union([z.string().uuid(), z.literal(''), z.null()]).optional(),
  })

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      message: 'Data pertanyaan, jawaban, dan role wawancara tidak valid.',
    })
  }

  const normalizedInterviewId =
    parsed.data.interviewId && parsed.data.interviewId.length > 0
      ? parsed.data.interviewId
      : null

  return {
    questions: parsed.data.questions,
    answers: parsed.data.answers,
    role: parsed.data.role,
    interviewId: normalizedInterviewId,
  }
}

/** Validate Gemini JSON array output for interview questions. */
export function parseGeminiInterviewQuestions(raw: unknown): string[] | null {
  const z = useZod()
  const schema = z.array(z.string().trim().min(1)).min(1)
  const parsed = schema.safeParse(raw)
  if (!parsed.success) return null
  return parsed.data.slice(0, 5)
}

/** Validate Gemini JSON object output for interview evaluation. */
export function parseGeminiInterviewEvaluation(
  raw: unknown,
  fallbackQuestions: string[],
): InterviewEvaluationResult | null {
  const z = useZod()

  const feedbackItemSchema = z.object({
    question: z.string().optional().default(''),
    score: z.coerce.number().min(0).max(100).catch(1),
    comment: z.string().optional().default(''),
  })

  const schema = z.object({
    overallScore: z.coerce.number().min(0).max(100),
    feedback: z.array(feedbackItemSchema).default([]),
    summary: z.string().trim().min(1),
  })

  const parsed = schema.safeParse(raw)
  if (!parsed.success) return null

  const normalizedFeedback: InterviewFeedbackItem[] = fallbackQuestions.map((question, index) => {
    const item = parsed.data.feedback[index]
    return {
      question: item?.question?.trim() || question,
      score: clampInterviewScore(item?.score ?? parsed.data.overallScore),
      comment: item?.comment?.trim() || 'Jawaban telah dievaluasi.',
    }
  })

  return {
    overallScore: clampInterviewScore(parsed.data.overallScore),
    feedback: normalizedFeedback,
    summary: parsed.data.summary,
  }
}

/** Clamp scores into 1..100 to match PostgreSQL CHECK constraints in result_interview & detail_result_interview. */
export function clampInterviewScore(score: number): number {
  if (!Number.isFinite(score)) return 1
  return Math.min(100, Math.max(1, Math.round(score)))
}

/** Save generated interview questions into interview_messages as assistant prompts. */
export async function saveInterviewQuestions(
  client: SupabaseClient<Database>,
  interviewId: string,
  userId: string,
  questions: string[],
): Promise<void> {
  if (!questions.length) return

  const rows = questions.map((question) => ({
    interview_id: interviewId,
    role: 'assistant',
    content: question,
    created_by: userId,
  }))

  const { error } = await client.from('interview_messages').insert(rows)
  if (error) {
    console.error('[Interview Start] Failed to save interview_messages:', error.message)
  }
}

/**
 * Persist interview evaluation cleanly across all normalized PRD tables:
 * 1. interview_simulations (final_score, ai_feedback, updated_by)
 * 2. interview_messages (user answers)
 * 3. result_interview (overall_score 1..100, summary_feedback)
 * 4. detail_result_interview (per-question question_text, user_answer, score 1..100, specific_feedback)
 */
export async function persistInterviewEvaluation(
  client: SupabaseClient<Database>,
  params: {
    interviewId: string
    userId: string
    questions: string[]
    answers: string[]
    evaluation: InterviewEvaluationResult
  },
): Promise<void> {
  const { interviewId, userId, questions, answers, evaluation } = params
  const overallScore = clampInterviewScore(evaluation.overallScore)

  const normalizedFeedback: InterviewFeedbackItem[] = questions.map((question, index) => {
    const fb = evaluation.feedback[index]
    return {
      question: fb?.question || question,
      score: clampInterviewScore(fb?.score ?? overallScore),
      comment: fb?.comment || '',
    }
  })

  const aiFeedbackPayload: Json = {
    summary: evaluation.summary,
    feedback: normalizedFeedback.map((item) => ({
      question: item.question,
      score: item.score,
      comment: item.comment,
    })),
  }

  // 1. Update parent interview_simulations summary columns (schema 001)
  const { error: simUpdateError } = await client
    .from('interview_simulations')
    .update({
      final_score: overallScore,
      ai_feedback: aiFeedbackPayload,
      updated_by: userId,
    })
    .eq('id', interviewId)
    .eq('user_id', userId)
    .is('deleted_at', null)

  if (simUpdateError) {
    console.error(
      '[Interview Evaluate] Failed to update interview_simulations:',
      simUpdateError.message,
    )
  }

  // 2. Save user answers into interview_messages if not already recorded
  const { count: existingUserMsgCount, error: msgCountError } = await client
    .from('interview_messages')
    .select('id', { count: 'exact', head: true })
    .eq('interview_id', interviewId)
    .eq('role', 'user')
    .is('deleted_at', null)

  if (msgCountError) {
    console.error(
      '[Interview Evaluate] Failed to check existing interview_messages:',
      msgCountError.message,
    )
  } else if ((existingUserMsgCount ?? 0) === 0) {
    const userMessageRows = questions.map((_, index) => ({
      interview_id: interviewId,
      role: 'user',
      content: answers[index]?.trim() || '(tidak dijawab)',
      created_by: userId,
    }))

    const { error: msgInsertError } = await client
      .from('interview_messages')
      .insert(userMessageRows)

    if (msgInsertError) {
      console.error(
        '[Interview Evaluate] Failed to insert user interview_messages:',
        msgInsertError.message,
      )
    }
  }

  // 3. Insert summary record into result_interview (schema 004)
  const { data: insertedResult, error: resultInsertError } = await client
    .from('result_interview')
    .insert({
      interview_id: interviewId,
      user_id: userId,
      overall_score: overallScore,
      summary_feedback: evaluation.summary,
      created_by: userId,
    })
    .select('id')
    .single()

  if (resultInsertError || !insertedResult) {
    console.error(
      '[Interview Evaluate] Failed to insert result_interview:',
      resultInsertError?.message || 'No row returned',
    )
    return
  }

  // 4. Insert per-question breakdown into detail_result_interview (schema 004)
  const detailRows = questions.map((question, index) => ({
    result_interview_id: insertedResult.id,
    question_text: question,
    user_answer: answers[index]?.trim() || '(tidak dijawab)',
    score: normalizedFeedback[index]?.score ?? overallScore,
    specific_feedback: normalizedFeedback[index]?.comment || null,
    created_by: userId,
  }))

  const { error: detailInsertError } = await client
    .from('detail_result_interview')
    .insert(detailRows)

  if (detailInsertError) {
    console.error(
      '[Interview Evaluate] Failed to insert detail_result_interview:',
      detailInsertError.message,
    )
  }
}

/** Extract statusCode safely from an unknown thrown error. */
export function getThrownStatusCode(error: unknown): number | undefined {
  if (typeof error === 'object' && error !== null && 'statusCode' in error) {
    const code = (error as { statusCode?: unknown }).statusCode
    return typeof code === 'number' ? code : undefined
  }
  return undefined
}
