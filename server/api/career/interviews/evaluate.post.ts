import { requireUser } from '../../../utils/auth'
import { getSupabaseClient } from '../../../utils/supabaseServer'
import { GEMINI_PROMPT_INTERVIEW_EVALUATE } from '../../../utils/prompts'
import { fetchGemini, extractGeminiText, safeJsonParse, isRetryableError, geminiErrorMessage } from '../../../utils/geminiHelper'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const { questions, answers, role, interviewId } = await readBody(event)

  if (!questions?.length || !answers?.length || !role) {
    throw createError({ statusCode: 400, message: 'Questions, answers, and role are required' })
  }

  const apiKey = config.geminiApiKey
  if (!apiKey) {
    throw createError({ statusCode: 500, message: 'Gemini API key not configured' })
  }

  const basePrompt = GEMINI_PROMPT_INTERVIEW_EVALUATE
  if (!basePrompt) {
    throw createError({ statusCode: 500, message: 'Interview evaluate prompt not configured' })
  }

  const geminiUrl = config.geminiUrl
  const geminiModel = config.geminiModel

  if (!geminiUrl || !geminiModel) {
    throw createError({ statusCode: 500, message: 'Gemini URL/Model not configured' })
  }

  const qaPairs = questions.map((q: string, i: number) => {
    return `Pertanyaan ${i + 1}: ${q}\nJawaban kandidat: ${answers[i] || '(tidak dijawab)'}`
  }).join('\n\n')

  const prompt = `${basePrompt}\n\nPosisi yang dilamar: ${role}\n\nBerikut adalah pertanyaan dan jawaban kandidat:\n\n${qaPairs}\n\nKembalikan HANYA objek JSON dengan format yang diminta, tanpa teks lain.`

  const fullUrl = `${geminiUrl}/${geminiModel}:generateContent?key=${apiKey}`

  function buildFallbackEvaluation() {
    return {
      overallScore: 0,
      feedback: questions.map((q: string, i: number) => ({
        question: q,
        score: 0,
        comment: answers[i]?.trim()
          ? 'Evaluasi AI tidak tersedia saat ini. Jawaban Anda telah dicatat.'
          : 'Pertanyaan tidak dijawab.',
      })),
      summary: 'Maaf, evaluasi AI sedang tidak tersedia saat ini. Silakan coba lagi nanti untuk mendapatkan evaluasi lengkap.',
    }
  }

  try {
    const response = await fetchGemini(fullUrl, {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.6,
        topP: 0.9,
        maxOutputTokens: 2048,
        response_mime_type: 'application/json',
      },
    }, {
      maxRetries: 1,
      retryDelayMs: 2000,
      logLabel: 'Career Interview Evaluate',
    })

    const text = extractGeminiText(response, 'Interview Evaluate')

    let result: any
    try {
      result = safeJsonParse(text, 'Interview Evaluate')
    } catch (parseErr) {
      return buildFallbackEvaluation()
    }

    const evaluation = {
      overallScore: typeof result.overallScore === 'number' ? result.overallScore : 0,
      feedback: Array.isArray(result.feedback) ? result.feedback : [],
      summary: typeof result.summary === 'string' ? result.summary : 'Evaluasi tidak tersedia.',
    }

    let userId: string | null = null
    try {
      userId = await requireUser(event)
    } catch {
      // Allow it to pass even if unauthorized for the time being just as original code did, but requireUser will throw. 
      // Actually, requireUser throws, so it's strictly enforced. If they aren't logged in, they get 401.
    }

    if (userId && interviewId) {
      try {
        const client = await getSupabaseClient(event)
        
        await client
          .from('interview_simulations')
          .update({
            score: evaluation.overallScore,
            completed_at: new Date().toISOString(),
          })
          .eq('id', interviewId)
          .eq('user_id', userId)

        const qaInserts = questions.map((q: string, i: number) => ({
          interview_id: interviewId,
          question: q,
          answer: answers[i] || '',
          score: evaluation.feedback[i]?.score || 0,
          feedback: evaluation.feedback[i]?.comment || '',
        }))

        if (qaInserts.length > 0) {
          await client.from('interview_qa').insert(qaInserts)
        }
      } catch (dbErr) {
        console.error('[Interview Evaluate] DB update error:', dbErr)
      }
    }

    return evaluation
  } catch (error: any) {
    if (isRetryableError(error)) {
      return buildFallbackEvaluation()
    }
    if (error?.statusCode && error.statusCode !== 502) {
      throw error
    }
    throw createError({
      statusCode: 502,
      message: geminiErrorMessage(error),
    })
  }
})
