import { getUserIdFromEvent, useSupabaseAdmin } from '../../utils/supabaseServer'
import { GEMINI_PROMPT_INTERVIEW_EVALUATE } from '../../utils/prompts'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const { questions, answers, role, interviewId } = await readBody(event)

  if (!questions?.length || !answers?.length || !role) {
    throw createError({ statusCode: 400, message: 'Questions, answers, and role are required' })
  }

  const apiKey = config.geminiApiKey
  if (!apiKey) {
    console.error('[Interview Evaluate] GEMINI_API_KEY is missing')
    throw createError({ statusCode: 500, message: 'Gemini API key not configured' })
  }

  const basePrompt = GEMINI_PROMPT_INTERVIEW_EVALUATE
  if (!basePrompt) {
    console.error('[Interview Evaluate] GEMINI_PROMPT_INTERVIEW_EVALUATE is missing')
    throw createError({ statusCode: 500, message: 'Interview evaluate prompt not configured' })
  }

  const geminiUrl = config.geminiUrl
  const geminiModel = config.geminiModel

  if (!geminiUrl || !geminiModel) {
    console.error('[Interview Evaluate] GEMINI_URL or GEMINI_MODEL is missing:', { geminiUrl, geminiModel })
    throw createError({ statusCode: 500, message: 'Gemini URL/Model not configured' })
  }

  const qaPairs = questions.map((q: string, i: number) => {
    return `Pertanyaan ${i + 1}: ${q}\nJawaban kandidat: ${answers[i] || '(tidak dijawab)'}`
  }).join('\n\n')

  const prompt = `${basePrompt}\n\nPosisi yang dilamar: ${role}\n\nBerikut adalah pertanyaan dan jawaban kandidat:\n\n${qaPairs}\n\nKembalikan HANYA objek JSON dengan format yang diminta, tanpa teks lain.`

  const fullUrl = `${geminiUrl}/${geminiModel}:generateContent?key=${apiKey}`

  // Generic fallback evaluation when API fails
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
    console.log('[Interview Evaluate] Calling Gemini API:', `${geminiUrl}/${geminiModel}`)

    const response = await fetchGemini(fullUrl, {
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.6,
        topP: 0.9,
        maxOutputTokens: 2048,
        response_mime_type: 'application/json',
      },
    }, {
      maxRetries: 1,
      retryDelayMs: 2000,
      logLabel: 'Interview Evaluate',
    })

    const text = extractGeminiText(response, 'Interview Evaluate')

    let result: any
    try {
      result = safeJsonParse(text, 'Interview Evaluate')
    } catch (parseErr) {
      console.error('[Interview Evaluate] JSON parse failed even after repair. Using fallback evaluation.')
      return buildFallbackEvaluation()
    }

    const evaluation = {
      overallScore: typeof result.overallScore === 'number' ? result.overallScore : 0,
      feedback: Array.isArray(result.feedback) ? result.feedback : [],
      summary: typeof result.summary === 'string' ? result.summary : 'Evaluasi tidak tersedia.',
    }

    // Save results to database if authenticated
    let userId: string | null = null
    try {
      userId = await getUserIdFromEvent(event)
    } catch {
      // Skip persistence
    }

    if (userId && interviewId && isValidUUID(interviewId)) {
      try {
        const admin = useSupabaseAdmin()

        // Update simulation with score and feedback
        await admin
          .from('interview_simulations')
          .update({
            final_score: evaluation.overallScore,
            ai_feedback: evaluation,
            updated_by: userId,
          })
          .eq('id', interviewId)
          .eq('user_id', userId)

        // Save all Q&A messages
        const messageRows: { interview_id: string; role: string; content: string; created_by: string }[] = []
        for (let i = 0; i < questions.length; i++) {
          messageRows.push({
            interview_id: interviewId,
            role: 'assistant',
            content: questions[i],
            created_by: userId,
          })
          messageRows.push({
            interview_id: interviewId,
            role: 'user',
            content: answers[i] || '(tidak dijawab)',
            created_by: userId,
          })
        }

        if (messageRows.length > 0) {
          await admin.from('interview_messages').insert(messageRows)
        }
      } catch (dbErr: any) {
        console.error('[Interview Evaluate] DB save error:', dbErr?.message || dbErr)
        // Continue — evaluation was already generated
      }
    }

    return evaluation
  } catch (error: any) {
    console.error('[Interview Evaluate] === FULL ERROR DETAIL ===')
    console.error('[Interview Evaluate] Error message:', error?.message || 'Unknown')
    console.error('[Interview Evaluate] Error status:', error?.statusCode || error?.status)
    console.error('[Interview Evaluate] Error data:', JSON.stringify(error?.data || {}).substring(0, 500))

    // Rate limit — return fallback evaluation instead of crashing
    if (isRateLimitError(error)) {
      console.warn('[Interview Evaluate] Rate limit hit, returning fallback evaluation.')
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
