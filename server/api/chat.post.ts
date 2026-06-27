import { getUserIdFromEvent, useSupabaseAdmin } from '../utils/supabaseServer'
import { GEMINI_PROMPT_CONSULTANT } from '../utils/prompts'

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

  const systemPrompt = GEMINI_PROMPT_CONSULTANT
  if (!systemPrompt) {
    throw createError({ statusCode: 500, message: 'Consultant prompt not configured' })
  }

  // Persist to database if user is authenticated
  let activeConsultationId = (consultationId && isValidUUID(consultationId)) ? consultationId : null
  let userId: string | null = null

  try {
    userId = await getUserIdFromEvent(event)
  } catch {
    // User not authenticated, skip persistence
  }

  if (userId) {
    try {
      const admin = useSupabaseAdmin()

      // Create new consultation if no valid ID provided
      if (!activeConsultationId) {
        const title = message.length > 60 ? message.substring(0, 60) + '...' : message
        const { data: newConsult, error: createError_ } = await admin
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
        await admin.from('consultation_messages').insert({
          consultation_id: activeConsultationId,
          role: 'user',
          content: message,
          created_by: userId,
        })
      }
    } catch (dbErr: any) {
      console.error('[Chat] DB persistence error:', dbErr?.message || dbErr)
      // Continue — chat can work without persistence
    }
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
      logLabel: 'Chat',
    })

    const candidate = (response as any)?.candidates?.[0]
    const finishReason = candidate?.finishReason
    if (finishReason === 'MAX_TOKENS') {
      console.warn('[Gemini] Response was truncated due to MAX_TOKENS limit')
    }

    let reply =
      candidate?.content?.parts?.[0]?.text ||
      'Maaf, saya tidak bisa memproses permintaan saat ini.'

    // Bersihkan sisa karakter markdown jika AI masih mengirimkannya
    reply = reply
      .replace(/\*\*/g, '') // Hilangkan bintang ganda (bold)
      .replace(/^#+\s/gm, '') // Hilangkan heading (#, ##, ###)
      .replace(/---/g, '') // Hilangkan garis (---)
      .trim()

    // Save AI reply to database
    if (userId && activeConsultationId) {
      const admin = useSupabaseAdmin()
      await admin.from('consultation_messages').insert({
        consultation_id: activeConsultationId,
        role: 'assistant',
        content: reply,
        created_by: userId,
      })
    }

    return { reply, consultationId: activeConsultationId }
  } catch (error: any) {
    console.error('Gemini API error:', error?.data || error)

    // User-friendly message for rate limit
    if (isRateLimitError(error)) {
      return {
        reply: 'Maaf, layanan AI sedang sibuk saat ini. Silakan coba lagi dalam beberapa detik.',
        consultationId: activeConsultationId,
      }
    }

    throw createError({
      statusCode: 502,
      message: geminiErrorMessage(error),
    })
  }
})
