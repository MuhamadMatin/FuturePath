import { getUserIdFromEvent, useSupabaseAdmin } from '../../utils/supabaseServer'
import { GEMINI_PROMPT_INTERVIEW_START } from '../../utils/prompts'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const { role, difficulty } = await readBody(event)

  if (!role || !difficulty) {
    throw createError({ statusCode: 400, message: 'Role and difficulty are required' })
  }

  const apiKey = config.geminiApiKey
  if (!apiKey) {
    console.error('[Interview Start] GEMINI_API_KEY is missing from runtimeConfig')
    throw createError({ statusCode: 500, message: 'Gemini API key not configured' })
  }

  const basePrompt = GEMINI_PROMPT_INTERVIEW_START
  if (!basePrompt) {
    console.error('[Interview Start] GEMINI_PROMPT_INTERVIEW_START is missing')
    throw createError({ statusCode: 500, message: 'Interview start prompt not configured' })
  }

  const geminiUrl = config.geminiUrl
  const geminiModel = config.geminiModel

  if (!geminiUrl || !geminiModel) {
    console.error('[Interview Start] GEMINI_URL or GEMINI_MODEL is missing:', { geminiUrl, geminiModel })
    throw createError({ statusCode: 500, message: 'Gemini URL/Model not configured' })
  }

  // Create DB record if authenticated
  let interviewId: string | null = null
  let userId: string | null = null

  try {
    userId = await getUserIdFromEvent(event)
  } catch {
    // User not authenticated, skip persistence
  }

  if (userId) {
    try {
      const admin = useSupabaseAdmin()
      const { data: newInterview, error: createErr } = await admin
        .from('interview_simulations')
        .insert({
          user_id: userId,
          target_role: role,
          difficulty,
          created_by: userId,
        })
        .select('id')
        .single()

      if (createErr) {
        console.error('[Interview Start] DB insert error:', createErr.message)
      } else if (newInterview) {
        interviewId = newInterview.id
      }
    } catch (dbErr) {
      console.error('[Interview Start] DB connection error:', dbErr)
      // Continue — interview can work without persistence
    }
  }

  const difficultyMap: Record<string, string> = {
    easy: 'mudah (pertanyaan dasar tentang motivasi, perkenalan diri, dan pengetahuan umum)',
    medium: 'sedang (pertanyaan situasional, teknis dasar, dan problem-solving ringan)',
    hard: 'sulit (pertanyaan teknis mendalam, studi kasus, dan behavioral questions kompleks)',
  }

  const prompt = `${basePrompt}\n\nPosisi: "${role}"\nTingkat kesulitan: ${difficultyMap[difficulty] || 'sedang'}\n\nKembalikan HANYA JSON array berisi tepat 5 string pertanyaan wawancara, tanpa teks lain.\nContoh format: ["Pertanyaan 1?", "Pertanyaan 2?", "Pertanyaan 3?", "Pertanyaan 4?", "Pertanyaan 5?"]`

  const fullUrl = `${geminiUrl}/${geminiModel}:generateContent?key=${apiKey}`

  // Static fallback questions if all API attempts fail
  const fallbackQuestions: Record<string, string[]> = {
    easy: [
      'Ceritakan tentang diri Anda dan mengapa Anda tertarik dengan posisi ini.',
      'Apa motivasi terbesar Anda dalam bekerja?',
      'Bagaimana Anda menggambarkan kekuatan dan kelemahan Anda?',
      'Apa yang Anda ketahui tentang perusahaan kami?',
      'Di mana Anda melihat diri Anda dalam 5 tahun ke depan?',
    ],
    medium: [
      'Ceritakan pengalaman saat Anda menghadapi tantangan besar di tempat kerja/sekolah dan bagaimana Anda mengatasinya.',
      'Bagaimana Anda memprioritaskan tugas ketika menghadapi banyak deadline bersamaan?',
      'Berikan contoh saat Anda harus bekerja sama dengan orang yang sulit diajak kerja sama.',
      'Jelaskan proyek atau pencapaian yang paling Anda banggakan.',
      'Bagaimana Anda tetap up-to-date dengan perkembangan di bidang ini?',
    ],
    hard: [
      'Jelaskan arsitektur sistem yang pernah Anda rancang dan keputusan teknis di baliknya.',
      'Bagaimana Anda menangani konflik prioritas antara tim teknis dan bisnis?',
      'Berikan contoh situasi di mana Anda harus membuat keputusan penting dengan data yang tidak lengkap.',
      'Bagaimana pendekatan Anda dalam melakukan code review atau quality assurance?',
      'Ceritakan saat Anda gagal dan apa yang Anda pelajari dari pengalaman tersebut.',
    ],
  }

  try {
    console.log('[Interview Start] Calling Gemini API:', `${geminiUrl}/${geminiModel}`)

    const response = await fetchGemini(fullUrl, {
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.8,
        topP: 0.9,
        maxOutputTokens: 512,
        response_mime_type: 'application/json',
      },
    }, {
      maxRetries: 1,
      retryDelayMs: 2000,
      logLabel: 'Interview Start',
    })

    const text = extractGeminiText(response, 'Interview Start')

    // Safe JSON parse with truncation repair
    let questions: string[]
    try {
      questions = safeJsonParse<string[]>(text, 'Interview Start')
    } catch (parseErr) {
      console.error('[Interview Start] JSON parse failed even after repair. Using fallback questions.')
      return { questions: fallbackQuestions[difficulty] || fallbackQuestions.medium, interviewId, fallback: true }
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      console.error('[Interview Start] Invalid questions format:', typeof questions, questions)
      return { questions: fallbackQuestions[difficulty] || fallbackQuestions.medium, interviewId, fallback: true }
    }

    // Ensure all items are strings
    const validQuestions = questions
      .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
      .slice(0, 5)

    if (validQuestions.length === 0) {
      return { questions: fallbackQuestions[difficulty] || fallbackQuestions.medium, interviewId, fallback: true }
    }

    return { questions: validQuestions, interviewId }
  } catch (error: any) {
    // Detailed error logging for debugging
    console.error('[Interview Start] === FULL ERROR DETAIL ===')
    console.error('[Interview Start] Error message:', error?.message || 'Unknown error')
    console.error('[Interview Start] Error status:', error?.statusCode || error?.status)
    console.error('[Interview Start] Error data:', JSON.stringify(error?.data || {}).substring(0, 500))

    // Rate limit — return user-friendly error with fallback
    if (isRateLimitError(error)) {
      console.warn('[Interview Start] Rate limit hit, returning fallback questions.')
      return { questions: fallbackQuestions[difficulty] || fallbackQuestions.medium, interviewId, fallback: true }
    }

    // If it's already an H3 error (from our createError calls), re-throw as-is
    if (error?.statusCode && error.statusCode !== 502) {
      throw error
    }

    throw createError({
      statusCode: 502,
      message: geminiErrorMessage(error),
    })
  }
})
