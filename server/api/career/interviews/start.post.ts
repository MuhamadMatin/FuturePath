import { requireUser } from '../../../utils/auth'
import { getSupabaseClient } from '../../../utils/supabaseServer'
import { GEMINI_PROMPT_INTERVIEW_START } from '../../../utils/prompts'
import {
  fetchGemini,
  extractGeminiText,
  safeJsonParse,
  isRetryableError,
  geminiErrorMessage,
} from '../../../utils/geminiHelper'
import {
  parseInterviewStartBody,
  parseGeminiInterviewQuestions,
  saveInterviewQuestions,
  getThrownStatusCode,
  type InterviewDifficulty,
} from '../../../utils/interviewPersistence'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const { role, difficulty } = parseInterviewStartBody(await readBody(event))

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
  const client = await getSupabaseClient(event)
  let interviewId: string | null = null

  try {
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
  } catch (dbErr: unknown) {
    console.error('[Interview Start] DB connection error:', dbErr)
  }

  const difficultyMap: Record<InterviewDifficulty, string> = {
    easy: 'mudah (pertanyaan dasar tentang motivasi, perkenalan diri, dan pengetahuan umum)',
    medium: 'sedang (pertanyaan situasional, teknis dasar, dan problem-solving ringan)',
    hard: 'sulit (pertanyaan teknis mendalam, studi kasus, dan behavioral questions kompleks)',
  }

  const prompt = `${basePrompt}\n\nTopik/Posisi/Beasiswa: "${role}"\nTingkat kesulitan: ${difficultyMap[difficulty]}\n\nKembalikan HANYA JSON array berisi tepat 5 string pertanyaan wawancara, tanpa teks lain.\nContoh format: ["Pertanyaan 1?", "Pertanyaan 2?", "Pertanyaan 3?", "Pertanyaan 4?", "Pertanyaan 5?"]`

  const fullUrl = `${geminiUrl}/${geminiModel}:generateContent?key=${apiKey}`

  const fallbackQuestions: Record<InterviewDifficulty, string[]> = {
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

  async function returnWithFallback(): Promise<{
    questions: string[]
    interviewId: string | null
    fallback: true
  }> {
    const questions = fallbackQuestions[difficulty]
    if (interviewId) {
      await saveInterviewQuestions(client, interviewId, userId, questions)
    }
    return { questions, interviewId, fallback: true }
  }

  try {
    const response = await fetchGemini(
      fullUrl,
      {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.8,
          topP: 0.9,
          maxOutputTokens: 512,
          response_mime_type: 'application/json',
        },
      },
      {
        maxRetries: 1,
        retryDelayMs: 2000,
        logLabel: 'Career Interview Start',
      },
    )

    const text = extractGeminiText(response, 'Interview Start')

    let rawQuestions: unknown
    try {
      rawQuestions = safeJsonParse<unknown>(text, 'Interview Start')
    } catch {
      return await returnWithFallback()
    }

    const validQuestions = parseGeminiInterviewQuestions(rawQuestions)
    if (!validQuestions) {
      return await returnWithFallback()
    }

    if (interviewId) {
      await saveInterviewQuestions(client, interviewId, userId, validQuestions)
    }

    return { questions: validQuestions, interviewId }
  } catch (error: unknown) {
    if (isRetryableError(error)) {
      return await returnWithFallback()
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
