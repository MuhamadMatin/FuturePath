import { requireUser } from '../../../utils/auth'
import { getSupabaseClient } from '../../../utils/supabaseServer'
import { GEMINI_PROMPT_SCHOLARSHIP_INTERVIEW_EVALUATE } from '../../../utils/prompts'
import {
  fetchGemini,
  extractGeminiText,
  safeJsonParse,
  isRetryableError,
  geminiErrorMessage,
} from '../../../utils/geminiHelper'
import {
  parseInterviewEvaluateBody,
  parseGeminiInterviewEvaluation,
  persistInterviewEvaluation,
  getThrownStatusCode,
  type InterviewEvaluationResult,
} from '../../../utils/interviewPersistence'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const { questions, answers, role, interviewId } = parseInterviewEvaluateBody(await readBody(event))
  const userId = await requireUser(event)

  const apiKey = config.geminiApiKey
  if (!apiKey) {
    throw createError({ statusCode: 500, message: 'Gemini API key not configured' })
  }

  const basePrompt = GEMINI_PROMPT_SCHOLARSHIP_INTERVIEW_EVALUATE
  if (!basePrompt) {
    throw createError({ statusCode: 500, message: 'Interview evaluate prompt not configured' })
  }

  const geminiUrl = config.geminiUrl
  const geminiModel = config.geminiModel

  if (!geminiUrl || !geminiModel) {
    throw createError({ statusCode: 500, message: 'Gemini URL/Model not configured' })
  }

  const qaPairs = questions
    .map((q, i) => `Pertanyaan ${i + 1}: ${q}\nJawaban kandidat: ${answers[i] || '(tidak dijawab)'}`)
    .join('\n\n')

  const prompt = `${basePrompt}\n\nBeasiswa yang dilamar: ${role}\n\nBerikut adalah pertanyaan dan jawaban kandidat:\n\n${qaPairs}\n\nKembalikan HANYA objek JSON dengan format yang diminta, tanpa teks lain.`

  const fullUrl = `${geminiUrl}/${geminiModel}:generateContent?key=${apiKey}`

  function buildFallbackEvaluation(): InterviewEvaluationResult {
    return {
      overallScore: 0,
      feedback: questions.map((q, i) => ({
        question: q,
        score: 0,
        comment: answers[i]?.trim()
          ? 'Evaluasi AI tidak tersedia saat ini. Jawaban Anda telah dicatat.'
          : 'Pertanyaan tidak dijawab.',
      })),
      summary:
        'Maaf, evaluasi AI sedang tidak tersedia saat ini. Silakan coba lagi nanti untuk mendapatkan evaluasi lengkap.',
    }
  }

  try {
    const response = await fetchGemini(
      fullUrl,
      {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.6,
          topP: 0.9,
          maxOutputTokens: 2048,
          response_mime_type: 'application/json',
        },
      },
      {
        maxRetries: 1,
        retryDelayMs: 2000,
        logLabel: 'Education Interview Evaluate',
      },
    )

    const text = extractGeminiText(response, 'Education Interview Evaluate')

    let rawResult: unknown
    try {
      rawResult = safeJsonParse<unknown>(text, 'Education Interview Evaluate')
    } catch {
      return buildFallbackEvaluation()
    }

    const evaluation = parseGeminiInterviewEvaluation(rawResult, questions)
    if (!evaluation) {
      return buildFallbackEvaluation()
    }

    if (interviewId) {
      try {
        const client = await getSupabaseClient(event)
        await persistInterviewEvaluation(client, {
          interviewId,
          userId,
          questions,
          answers,
          evaluation,
        })
      } catch (dbErr: unknown) {
        console.error('[Education Interview Evaluate] DB persistence error:', dbErr)
      }
    }

    return evaluation
  } catch (error: unknown) {
    if (isRetryableError(error)) {
      return buildFallbackEvaluation()
    }
    const statusCode = getThrownStatusCode(error)
    if (statusCode && statusCode !== 502) {
      throw error
    }
    throw createError({
      statusCode: 502,
      message: geminiErrorMessage(error),
    })
  }
})
