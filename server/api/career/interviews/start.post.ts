import { requireUser } from '../../../utils/auth'
import { getSupabaseClient } from '../../../utils/supabaseServer'
import { GEMINI_PROMPT_INTERVIEW_START } from '../../../utils/prompts'
import { fetchGemini, extractGeminiText, safeJsonParse, isRetryableError, geminiErrorMessage } from '../../../utils/geminiHelper'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const { role, difficulty } = await readBody(event)

  if (!role || !difficulty) {
    throw createError({ statusCode: 400, message: 'Role and difficulty are required' })
  }

  const apiKey = config.geminiApiKey
  if (!apiKey) {
    throw createError({ statusCode: 500, message: 'Gemini API key not configured' })
  }

  const basePrompt = GEMINI_PROMPT_INTERVIEW_START
  if (!basePrompt) {
    throw createError({ statusCode: 500, message: 'Interview start prompt not configured' })
  }

  const geminiUrl = config.geminiUrl
  const geminiModel = config.geminiModel

  if (!geminiUrl || !geminiModel) {
    throw createError({ statusCode: 500, message: 'Gemini URL/Model not configured' })
  }

  const userId = await requireUser(event)
  let interviewId: string | null = null

  try {
    const client = await getSupabaseClient(event)
    const { data: newInterview, error: createErr } = await client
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
  }

  const difficultyMap: Record<string, string> = {
    easy: 'mudah (pertanyaan dasar tentang motivasi, perkenalan diri, dan pengetahuan umum)',
    medium: 'sedang (pertanyaan situasional, teknis dasar, dan problem-solving ringan)',
    hard: 'sulit (pertanyaan teknis mendalam, studi kasus, dan behavioral questions kompleks)',
  }

  const prompt = `${basePrompt}\n\nTopik/Posisi/Beasiswa: "${role}"\nTingkat kesulitan: ${difficultyMap[difficulty] || 'sedang'}\n\nKembalikan HANYA JSON array berisi tepat 5 string pertanyaan wawancara, tanpa teks lain.\nContoh format: ["Pertanyaan 1?", "Pertanyaan 2?", "Pertanyaan 3?", "Pertanyaan 4?", "Pertanyaan 5?"]`

  const fullUrl = `${geminiUrl}/${geminiModel}:generateContent?key=${apiKey}`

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
    const response = await fetchGemini(fullUrl, {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.8,
        topP: 0.9,
        maxOutputTokens: 512,
        response_mime_type: 'application/json',
      },
    }, {
      maxRetries: 1,
      retryDelayMs: 2000,
      logLabel: 'Career Interview Start',
    })

    const text = extractGeminiText(response, 'Interview Start')

    let questions: string[]
    try {
      questions = safeJsonParse<string[]>(text, 'Interview Start')
    } catch (parseErr) {
      return { questions: fallbackQuestions[difficulty] || fallbackQuestions.medium, interviewId, fallback: true }
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return { questions: fallbackQuestions[difficulty] || fallbackQuestions.medium, interviewId, fallback: true }
    }

    const validQuestions = questions
      .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
      .slice(0, 5)

    if (validQuestions.length === 0) {
      return { questions: fallbackQuestions[difficulty] || fallbackQuestions.medium, interviewId, fallback: true }
    }

    return { questions: validQuestions, interviewId }
  } catch (error: any) {
    if (isRetryableError(error)) {
      return { questions: fallbackQuestions[difficulty] || fallbackQuestions.medium, interviewId, fallback: true }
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
