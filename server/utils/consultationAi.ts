import type { H3Event } from 'h3'
import type { SupabaseClient } from '@supabase/supabase-js'
import type {
  ConsultationSessionType,
  ConsultationStatus,
  ConsultationTopicCategory,
  ConsultationUrgency,
  Database,
  Json,
} from '~/types/database.types'
import { requireRole, STUDENT_ROLES } from './auth'
import { getSupabaseClient } from './supabaseServer'
import {
  fetchGemini,
  isRetryableError,
  geminiErrorMessage,
  safeJsonParse,
} from './geminiHelper'

export interface ConsultationChatPayload {
  message: string
  consultationId: string | null
  history: Array<{ role: 'user' | 'assistant' | 'guru_bk'; content: string }>
}

export interface StructuredConsultationAiOutput {
  reply_to_student: string
  is_temporary_advice: true
  urgency_level: ConsultationUrgency
  requires_bk_escalation: boolean
  topic_category: ConsultationTopicCategory
  summary_for_bk: string[]
  suggested_action_for_bk: string
}

export interface ConsultationChatResponse {
  reply: string | null
  consultationId: string | null
  aiPaused: boolean
  status: string
  urgency: ConsultationUrgency
  escalatedToBk: boolean
  isTemporaryAdvice: boolean
  topicCategory: ConsultationTopicCategory
  sessionType: ConsultationSessionType
}

export interface ConsultationHandlerOptions {
  sessionType: ConsultationSessionType
  defaultTopicCategory: ConsultationTopicCategory
  systemPrompt: string
  titlePrefix?: string
  logLabel: string
}

const CRISIS_KEYWORD_REGEX =
  /\b(bunuh\s*diri|ingin\s*mati|pengen\s*mati|mau\s*mati|mengakhiri\s*hidup|menyakiti\s*diri|melukai\s*diri|self[\s-]*harm|depresi\s*berat|dianiaya|pelecehan|kekerasan\s*seksual)\b/i

const STRUCTURED_OUTPUT_INSTRUCTION = `

## ATURAN GUARDRAIL & FORMAT OUTPUT JSON WAJIB
1. DILARANG memberikan diagnosis psikologis/medis dan DILARANG menjamin diterima kuliah, beasiswa, atau pekerjaan.
2. Gunakan HANYA data dari [PROFIL AKTUAL SISWA] yang diberikan di bawah jika relevan. JANGAN mengarang sekolah, jurusan, nilai, atau keahlian yang tidak tertulis di profil. Jika data tidak ada, sarankan konfirmasi bersama Guru BK.
3. Jawab HANYA dalam format JSON object valid (tanpa blok markdown \`\`\`) dengan skema persis berikut:
{
  "reply_to_student": "Jawaban ramah, jelas, dalam teks biasa (plain text) tanpa markdown (** / ### / ---). Gunakan strip (-) atau angka untuk daftar.",
  "is_temporary_advice": true,
  "urgency_level": "low | medium | high",
  "requires_bk_escalation": false,
  "topic_category": "karir | pendidikan | emosional | akademik",
  "summary_for_bk": ["Poin ringkas kondisi/pertanyaan siswa untuk Guru BK"],
  "suggested_action_for_bk": "Saran tindak lanjut konkret untuk Guru BK sekolah"
}
4. Jika siswa menunjukkan tekanan emosional berat, krisis, konflik keluarga serius, bullying, atau kebutuhan intervensi konselor segera, WAJIB set "urgency_level": "high" dan "requires_bk_escalation": true.`

/** Validate incoming consultation chat request payload with nuxt-zod. */
export function parseConsultationChatBody(body: unknown): ConsultationChatPayload {
  const z = useZod()

  const schema = z.object({
    message: z
      .string()
      .trim()
      .min(1, 'Pesan tidak boleh kosong.')
      .max(4000, 'Pesan maksimal 4000 karakter.'),
    consultationId: z
      .union([z.string().uuid(), z.literal(''), z.null()])
      .optional(),
    history: z
      .array(
        z.object({
          role: z.enum(['user', 'assistant', 'guru_bk']),
          content: z.string(),
        }),
      )
      .optional()
      .default([]),
  })

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      message: 'Payload pesan konsultasi tidak valid.',
    })
  }

  const normalizedId =
    parsed.data.consultationId && parsed.data.consultationId.length > 0
      ? parsed.data.consultationId
      : null

  return {
    message: parsed.data.message,
    consultationId: normalizedId,
    history: parsed.data.history,
  }
}

/** Validate and normalize Gemini structured JSON response using nuxt-zod. */
export function parseStructuredConsultationAiOutput(
  raw: unknown,
  defaultTopicCategory: ConsultationTopicCategory,
): StructuredConsultationAiOutput | null {
  const z = useZod()

  const schema = z.object({
    reply_to_student: z.string().trim().min(1),
    is_temporary_advice: z.boolean().optional().default(true),
    urgency_level: z.enum(['low', 'medium', 'high']).catch('low'),
    requires_bk_escalation: z.boolean().catch(false),
    topic_category: z
      .enum(['karir', 'pendidikan', 'emosional', 'akademik'])
      .catch(defaultTopicCategory),
    summary_for_bk: z.array(z.string().trim().min(1)).max(6).catch([]),
    suggested_action_for_bk: z.string().trim().catch(''),
  })

  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    return null
  }

  return {
    reply_to_student: cleanPlainTextReply(parsed.data.reply_to_student),
    is_temporary_advice: true,
    urgency_level: parsed.data.urgency_level,
    requires_bk_escalation: parsed.data.requires_bk_escalation,
    topic_category: parsed.data.topic_category,
    summary_for_bk: parsed.data.summary_for_bk,
    suggested_action_for_bk:
      parsed.data.suggested_action_for_bk ||
      'Tinjau ringkasan percakapan siswa dan berikan arahan resmi bila diperlukan.',
  }
}

function cleanPlainTextReply(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .replace(/^#+\s/gm, '')
    .replace(/---/g, '')
    .trim()
}

function extractNestedRecord<T>(value: unknown): T | null {
  if (Array.isArray(value)) {
    return (value[0] as T | undefined) ?? null
  }
  if (typeof value === 'object' && value !== null) {
    return value as T
  }
  return null
}

/** Fetch actual student profile, education, and skills from DB for anti-hallucination context grounding. */
export async function fetchStudentGroundingContext(
  client: SupabaseClient<Database>,
  userId: string,
): Promise<string> {
  try {
    const [profileRes, educationsRes, skillsRes] = await Promise.all([
      client
        .from('users')
        .select('full_name, username, birth_date')
        .eq('id', userId)
        .is('deleted_at', null)
        .maybeSingle(),
      client
        .from('user_educations')
        .select(
          'major, start_year, end_year, institution:institutions(name, type)',
        )
        .eq('user_id', userId)
        .is('deleted_at', null)
        .order('start_year', { ascending: false }),
      client
        .from('user_skills')
        .select(
          'proficiency_level, skill:skills(name, category:skill_categories(name))',
        )
        .eq('user_id', userId)
        .is('deleted_at', null),
    ])

    const lines: string[] = ['## [PROFIL AKTUAL SISWA — CONTEXT GROUNDING]']

    const fullName = profileRes.data?.full_name?.trim()
    if (fullName) {
      lines.push(`- Nama Siswa: ${fullName}`)
    }

    const educations = educationsRes.data || []
    if (educations.length > 0) {
      const eduText = educations
        .map((edu) => {
          const inst = extractNestedRecord<{ name?: string; type?: string }>(
            edu.institution,
          )
          const instName = inst?.name ? `${inst.name}` : 'Institusi tidak tercatat'
          const instType = inst?.type ? ` (${inst.type})` : ''
          const period = edu.end_year
            ? `${edu.start_year}-${edu.end_year}`
            : `${edu.start_year}-sekarang`
          return `${edu.major} di ${instName}${instType} [${period}]`
        })
        .join('; ')
      lines.push(`- Riwayat Pendidikan & Jurusan: ${eduText}`)
    } else {
      lines.push(
        '- Riwayat Pendidikan & Jurusan: Belum diisi di profil (JANGAN mengarang jurusan/sekolah; sarankan melengkapi profil atau diskusi dengan Guru BK).',
      )
    }

    const skills = skillsRes.data || []
    if (skills.length > 0) {
      const skillText = skills
        .map((entry) => {
          const skillRec = extractNestedRecord<{
            name?: string
            category?: unknown
          }>(entry.skill)
          const catRec = extractNestedRecord<{ name?: string }>(
            skillRec?.category,
          )
          const skillName = skillRec?.name || 'Skill'
          const level = entry.proficiency_level
            ? ` (${entry.proficiency_level})`
            : ''
          const cat = catRec?.name ? `[${catRec.name}] ` : ''
          return `${cat}${skillName}${level}`
        })
        .join(', ')
      lines.push(`- Keahlian Terdaftar: ${skillText}`)
    } else {
      lines.push(
        '- Keahlian Terdaftar: Belum diisi di profil (JANGAN mengasumsikan keahlian siswa secara sepihak).',
      )
    }

    return lines.join('\n')
  } catch (err: unknown) {
    console.warn('[Context Grounding] Failed to fetch student profile:', err)
    return '## [PROFIL AKTUAL SISWA — CONTEXT GROUNDING]\n- Data profil belum tersedia saat ini. Jangan mengarang latar belakang siswa dan sarankan validasi bersama Guru BK.'
  }
}

function resolveHigherUrgency(
  current: string | null | undefined,
  incoming: ConsultationUrgency,
): ConsultationUrgency {
  const rank: Record<ConsultationUrgency, number> = {
    low: 1,
    medium: 2,
    high: 3,
  }
  const normalizedCurrent: ConsultationUrgency =
    current === 'high' || current === 'medium' ? current : 'low'
  return rank[incoming] >= rank[normalizedCurrent] ? incoming : normalizedCurrent
}

function resolveNextConsultationStatus(
  currentStatus: string | null | undefined,
  shouldEscalate: boolean,
): ConsultationStatus {
  if (currentStatus === 'bk_takeover' || currentStatus === 'completed') {
    return currentStatus
  }
  if (shouldEscalate) {
    return 'pending_bk'
  }
  if (currentStatus === 'pending_bk' || currentStatus === 'verified_bk') {
    return currentStatus
  }
  return 'ai_draft'
}

/**
 * Full 6-stage Anti-Hallucination & Guru BK Guardrail pipeline (PRD Section 5.3):
 * 1. Auth/RBAC + check `is_ai_paused` (skip Gemini when Guru BK took over)
 * 2. Fetch Context Grounding (`users`, `user_educations`, `user_skills`) + last 10 DB messages
 * 3. Assemble strict system prompt
 * 4. Call Gemini with `application/json` + validate output via Zod (`useZod()`)
 * 5. Evaluate auto-escalation guardrail (`urgency_level === 'high'` or `requires_bk_escalation`)
 * 6. Persist student/AI messages + BK summary metadata
 */
export async function handleConsultationChat(
  event: H3Event,
  options: ConsultationHandlerOptions,
): Promise<ConsultationChatResponse> {
  const config = useRuntimeConfig()
  const { message, consultationId, history } = parseConsultationChatBody(
    await readBody(event),
  )

  const { userId } = await requireRole(event, STUDENT_ROLES)
  const client = await getSupabaseClient(event)

  let activeConsultationId: string | null = consultationId
  let existingSession: {
    id: string
    status: string
    urgency: string
    is_ai_paused: boolean
    escalated_at: string | null
    session_type: string
  } | null = null

  // STAGE 1: Validate existing session ownership & `is_ai_paused` status
  if (activeConsultationId) {
    const { data: foundSession, error: lookupError } = await client
      .from('career_consultations')
      .select('id, status, urgency, is_ai_paused, escalated_at, session_type')
      .eq('id', activeConsultationId)
      .eq('user_id', userId)
      .is('deleted_at', null)
      .maybeSingle()

    if (lookupError || !foundSession) {
      activeConsultationId = null
    } else {
      existingSession = foundSession
    }
  }

  // Create new consultation session if none exists
  if (!activeConsultationId) {
    const trimmedTitle =
      message.length > 60 ? `${message.substring(0, 60)}...` : message
    const title = options.titlePrefix
      ? `${options.titlePrefix} ${trimmedTitle}`
      : trimmedTitle

    const { data: newConsult, error: createErr } = await client
      .from('career_consultations')
      .insert({
        user_id: userId,
        title,
        status: 'ai_draft',
        session_type: options.sessionType,
        urgency: 'low',
        topic_category: options.defaultTopicCategory,
        is_ai_paused: false,
        created_by: userId,
      })
      .select('id, status, urgency, is_ai_paused, escalated_at, session_type')
      .single()

    if (createErr) {
      console.error(`[${options.logLabel}] Failed to create consultation:`, createErr.message)
    } else if (newConsult) {
      activeConsultationId = newConsult.id
      existingSession = newConsult
    }
  }

  // Always save the student's message first
  if (activeConsultationId) {
    const { error: userMsgErr } = await client
      .from('consultation_messages')
      .insert({
        consultation_id: activeConsultationId,
        role: 'user',
        content: message,
        sender_id: userId,
        is_temporary_advice: false,
        verification_status: 'unverified',
        created_by: userId,
      })

    if (userMsgErr) {
      console.error(
        `[${options.logLabel}] Failed to insert student message:`,
        userMsgErr.message,
      )
    }
  }

  // GUARDRAIL WAJIB: Stop immediately if Guru BK has taken over (`is_ai_paused === true`)
  if (
    existingSession &&
    (existingSession.is_ai_paused || existingSession.status === 'bk_takeover')
  ) {
    const currentUrgency: ConsultationUrgency =
      existingSession.urgency === 'high' || existingSession.urgency === 'medium'
        ? existingSession.urgency
        : 'low'

    return {
      reply: null,
      consultationId: activeConsultationId,
      aiPaused: true,
      status: existingSession.status,
      urgency: currentUrgency,
      escalatedToBk: true,
      isTemporaryAdvice: false,
      topicCategory: options.defaultTopicCategory,
      sessionType: options.sessionType,
    }
  }

  // Verify Gemini configuration only when AI needs to respond
  const apiKey = config.geminiApiKey
  const geminiUrl = config.geminiUrl
  const geminiModel = config.geminiModel
  if (!apiKey || !geminiUrl || !geminiModel) {
    throw createError({
      statusCode: 500,
      message: 'Konfigurasi Gemini API belum lengkap di server.',
    })
  }

  // STAGE 2: Context Grounding + Last 10 DB messages
  const [groundingBlock, dbHistoryRes] = await Promise.all([
    fetchStudentGroundingContext(client, userId),
    activeConsultationId
      ? client
          .from('consultation_messages')
          .select('role, content')
          .eq('consultation_id', activeConsultationId)
          .is('deleted_at', null)
          .order('created_at', { ascending: false })
          .limit(11)
      : Promise.resolve({ data: null }),
  ])

  const contents: Array<{ role: string; parts: Array<{ text: string }> }> = []

  const dbMessages = (dbHistoryRes.data || []).reverse()
  if (dbMessages.length > 0) {
    for (const msg of dbMessages) {
      const contentText =
        msg.role === 'guru_bk'
          ? `[Pesan Resmi Guru BK]: ${msg.content}`
          : msg.content
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: contentText }],
      })
    }
  } else {
    for (const msg of history.slice(-10)) {
      const contentText =
        msg.role === 'guru_bk'
          ? `[Pesan Resmi Guru BK]: ${msg.content}`
          : msg.content
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: contentText }],
      })
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    })
  }

  // STAGE 3: Assemble strict system instruction
  const assembledSystemPrompt = `${options.systemPrompt}\n\n${groundingBlock}${STRUCTURED_OUTPUT_INSTRUCTION}`
  const fullUrl = `${geminiUrl}/${geminiModel}:generateContent?key=${apiKey}`

  // STAGE 4: Call Gemini Structured Output + Validate via Zod
  try {
    const response = await fetchGemini(
      fullUrl,
      {
        system_instruction: {
          parts: [{ text: assembledSystemPrompt }],
        },
        contents,
        generationConfig: {
          temperature: options.sessionType === 'curhat' ? 0.6 : 0.7,
          topP: 0.9,
          maxOutputTokens: 4096,
          response_mime_type: 'application/json',
        },
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
          {
            category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
            threshold: 'BLOCK_ONLY_HIGH',
          },
          {
            category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
            threshold: 'BLOCK_ONLY_HIGH',
          },
        ],
      },
      {
        maxRetries: 1,
        retryDelayMs: 2000,
        logLabel: options.logLabel,
      },
    )

    const candidate = (
      response as {
        candidates?: Array<{
          finishReason?: string
          content?: { parts?: Array<{ text?: string }> }
        }>
      }
    )?.candidates?.[0]

    if (candidate?.finishReason === 'MAX_TOKENS') {
      console.warn(`[${options.logLabel}] Gemini response truncated by MAX_TOKENS`)
    }

    const rawText = candidate?.content?.parts?.[0]?.text || ''

    let validatedOutput: StructuredConsultationAiOutput | null = null
    if (rawText) {
      try {
        const parsedJson = safeJsonParse<unknown>(rawText, options.logLabel)
        validatedOutput = parseStructuredConsultationAiOutput(
          parsedJson,
          options.defaultTopicCategory,
        )
      } catch {
        // Fallback below if Gemini returned non-JSON plain text
      }
    }

    const hasCrisisKeyword = CRISIS_KEYWORD_REGEX.test(message)

    if (!validatedOutput) {
      const safeFallbackReply =
        rawText && !rawText.trim().startsWith('{')
          ? cleanPlainTextReply(rawText)
          : 'Terima kasih sudah berbagi cerita. Saat ini sistem AI hanya dapat memberikan tanggapan sementara yang terbatas. Silakan lanjutkan ceritamu atau tekan tombol "Hubungkan ke Guru BK" agar konselor sekolah dapat mendampingimu secara langsung.'

      validatedOutput = {
        reply_to_student: safeFallbackReply,
        is_temporary_advice: true,
        urgency_level: hasCrisisKeyword ? 'high' : 'low',
        requires_bk_escalation: hasCrisisKeyword,
        topic_category: options.defaultTopicCategory,
        summary_for_bk: [
          message.length > 140 ? `${message.slice(0, 140)}...` : message,
        ],
        suggested_action_for_bk: hasCrisisKeyword
          ? 'Segera lakukan peninjauan prioritas tinggi dan hubungi siswa secara langsung.'
          : 'Tinjau percakapan siswa saat sesi dieskalasi.',
      }
    } else if (hasCrisisKeyword) {
      // Defense-in-depth server guardrail for explicit crisis keywords
      validatedOutput = {
        ...validatedOutput,
        urgency_level: 'high',
        requires_bk_escalation: true,
      }
    }

    // STAGE 5: Server-side escalation guardrail
    const shouldEscalate =
      validatedOutput.urgency_level === 'high' ||
      validatedOutput.requires_bk_escalation

    const nextUrgency = resolveHigherUrgency(
      existingSession?.urgency,
      shouldEscalate && validatedOutput.urgency_level === 'low'
        ? 'medium'
        : validatedOutput.urgency_level,
    )

    const nextStatus = resolveNextConsultationStatus(
      existingSession?.status,
      shouldEscalate,
    )

    // STAGE 6: Persist AI reply & update consultation metadata for Guru BK
    if (activeConsultationId) {
      const summaryPayload: Json = validatedOutput.summary_for_bk
      const consultationUpdate: Database['public']['Tables']['career_consultations']['Update'] =
        {
          status: nextStatus,
          urgency: nextUrgency,
          topic_category: validatedOutput.topic_category,
          ai_summary: summaryPayload,
          ai_suggested_action: validatedOutput.suggested_action_for_bk,
          updated_by: userId,
        }

      if (shouldEscalate && !existingSession?.escalated_at) {
        consultationUpdate.escalated_at = new Date().toISOString()
      }

      const [msgInsertRes, consultUpdateRes] = await Promise.all([
        client.from('consultation_messages').insert({
          consultation_id: activeConsultationId,
          role: 'assistant',
          content: validatedOutput.reply_to_student,
          is_temporary_advice: true,
          verification_status: 'unverified',
          created_by: userId,
        }),
        client
          .from('career_consultations')
          .update(consultationUpdate)
          .eq('id', activeConsultationId)
          .eq('user_id', userId)
          .is('deleted_at', null),
      ])

      if (msgInsertRes.error) {
        console.error(
          `[${options.logLabel}] Failed to insert AI reply:`,
          msgInsertRes.error.message,
        )
      }
      if (consultUpdateRes.error) {
        console.error(
          `[${options.logLabel}] Failed to update consultation metadata:`,
          consultUpdateRes.error.message,
        )
      }
    }

    return {
      reply: validatedOutput.reply_to_student,
      consultationId: activeConsultationId,
      aiPaused: false,
      status: nextStatus,
      urgency: nextUrgency,
      escalatedToBk: shouldEscalate || nextStatus === 'pending_bk',
      isTemporaryAdvice: true,
      topicCategory: validatedOutput.topic_category,
      sessionType: options.sessionType,
    }
  } catch (error: unknown) {
    console.error(`[${options.logLabel}] Gemini API error:`, error)
    const statusCode =
      typeof error === 'object' && error !== null && 'statusCode' in error
        ? Number((error as { statusCode?: unknown }).statusCode) || 500
        : 500

    if (isRetryableError(error)) {
      throw createError({ statusCode, message: geminiErrorMessage(error) })
    }
    throw createError({
      statusCode: 500,
      message: 'Gagal terhubung ke Asisten AI. Silakan coba lagi.',
    })
  }
}
