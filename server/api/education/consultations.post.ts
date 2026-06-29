import { requireUser } from '../../utils/auth'
import { getSupabaseClient } from '../../utils/supabaseServer'
import { GEMINI_PROMPT_EDUCATION_CONSULTANT } from '../../utils/prompts'
import { fetchGemini, isRetryableError, geminiErrorMessage } from '../../utils/geminiHelper'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const { message, history, consultationId } = await readBody(event)

  if (!message) {
    throw createError({ statusCode: 400, message: 'Message is required' })
  }

  const apiKey = config.geminiApiKey
  if (!apiKey) {
    throw createError({ statusCode: 500, message: 'Gemini API key not configured' })
  }

  const systemPrompt = GEMINI_PROMPT_EDUCATION_CONSULTANT
  if (!systemPrompt) {
    throw createError({ statusCode: 500, message: 'Consultant prompt not configured' })
  }

  const userId = await requireUser(event)
  let activeConsultationId = (consultationId && isValidUUID(consultationId)) ? consultationId : null

  try {
    const client = await getSupabaseClient(event)

    // Create new consultation if no valid ID provided
    if (!activeConsultationId) {
      let title = message.length > 60 ? message.substring(0, 60) + '...' : message
      title = `[Pendidikan] ${title}`
      
      const { data: newConsult, error: createError_ } = await client
        .from('career_consultations')
        .insert({
          user_id: userId,
          title,
          status: 'active',
          created_by: userId,
        })
        .select('id')
        .single()

      if (!createError_ && newConsult) {
        activeConsultationId = newConsult.id
      }
    }

    // Save user message
    if (activeConsultationId) {
      await client.from('consultation_messages').insert({
        consultation_id: activeConsultationId,
        role: 'user',
        content: message,
        created_by: userId,
      })
    }
  } catch (dbErr: any) {
    console.error('[Chat] DB persistence error:', dbErr?.message || dbErr)
  }

  // Build Gemini request
  const contents = []

  if (history && Array.isArray(history)) {
    for (const msg of history) {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      })
    }
  }

  contents.push({
    role: 'user',
    parts: [{ text: message }],
  })

  const geminiUrl = config.geminiUrl
  const geminiModel = config.geminiModel
  const fullUrl = `${geminiUrl}/${geminiModel}:generateContent?key=${apiKey}`

  try {
    const response = await fetchGemini(fullUrl, {
      system_instruction: {
        parts: [{ text: systemPrompt + '\n\nPENTING: Berikan jawaban dalam format teks biasa (plain text) tanpa menggunakan formatting markdown apapun. JANGAN gunakan ** untuk teks tebal, JANGAN gunakan ### atau # untuk heading, JANGAN gunakan --- untuk garis batas. Gunakan strip (-) atau angka untuk membuat daftar (list).' }],
      },
      contents,
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 8192,
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
      ],
    }, {
      maxRetries: 1,
      retryDelayMs: 2000,
      logLabel: 'Education Consultation',
    })

    const candidate = (response as any)?.candidates?.[0]
    const finishReason = candidate?.finishReason
    if (finishReason === 'MAX_TOKENS') {
      console.warn('[Gemini] Response was truncated due to MAX_TOKENS limit')
    }

    let reply =
      candidate?.content?.parts?.[0]?.text ||
      'Maaf, saya tidak bisa memproses permintaan saat ini.'

    reply = reply
      .replace(/\*\*/g, '')
      .replace(/^#+\s/gm, '')
      .replace(/---/g, '')
      .trim()

    if (activeConsultationId) {
      const client2 = await getSupabaseClient(event)
      await client2.from('consultation_messages').insert({
        consultation_id: activeConsultationId,
        role: 'assistant',
        content: reply,
        created_by: userId,
      })
    }

    return { reply, consultationId: activeConsultationId }
  } catch (error: any) {
    console.error('Gemini API error:', error?.data || error)
    const statusCode = error?.statusCode || error?.status || error?.data?.error?.code || 500
    if (isRetryableError(error)) {
      throw createError({ statusCode, message: geminiErrorMessage(error) })
    }
    throw createError({ statusCode: 500, message: 'Gagal terhubung ke AI Consultant.' })
  }
})

// Quick valid UUID check
function isValidUUID(id: string) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(id)
}
