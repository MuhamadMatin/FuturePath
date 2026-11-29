import { ref, reactive, computed, onUnmounted, watch } from 'vue'
import type { RealtimeChannel } from '@supabase/supabase-js'
import type { Database } from '~/types/database.types'

export interface ChatMessage {
  id?: string
  role: 'user' | 'assistant' | 'guru_bk'
  content: string
  isTemporaryAdvice?: boolean
  verificationStatus?: string
}

export interface LoadedConsultationMeta {
  id: string
  title: string
  status?: string
  session_type?: string
  urgency?: string
  is_ai_paused?: boolean
  escalated_at?: string | null
  created_at: string
}

interface ConsultationApiResponse {
  reply: string | null
  consultationId: string | null
  aiPaused?: boolean
  status?: string
  urgency?: string
  escalatedToBk?: boolean
  isTemporaryAdvice?: boolean
}

interface EscalateApiResponse {
  id: string
  status: string
  urgency: string
  is_ai_paused: boolean
  escalated_at: string | null
  alreadyEscalated?: boolean
}

export interface EscalationActionResult {
  ok: boolean
  needsMessage?: boolean
  alreadyEscalated?: boolean
  message: string
}

export function useAIConsultation(endpoint: string) {
  const messages = ref<ChatMessage[]>([])
  const userInput = ref('')
  const loading = ref(false)
  const resumeLoading = ref(false)
  const errorMessage = ref<string | null>(null)
  const textareaRef = ref<HTMLTextAreaElement>()
  const consultationId = ref<string | null>(null)

  // Session & Guru BK guardrail states
  const sessionStatus = ref<string>('ai_draft')
  const isAiPaused = ref<boolean>(false)
  const sessionUrgency = ref<string>('low')
  const escalatedToBk = ref<boolean>(false)
  const escalating = ref<boolean>(false)
  const escalationMessage = ref<string | null>(null)

  // Shared navbar states (synced with app/layouts/dashboard.vue)
  const activeConsultationStatus = useState<string>(
    'active-consultation-status',
    () => 'ai_draft',
  )
  const activeConsultationAiPaused = useState<boolean>(
    'active-consultation-ai-paused',
    () => false,
  )
  const consultationEscalating = useState<boolean>(
    'consultation-escalating',
    () => false,
  )

  const { authFetch } = useAuthFetch()
  const supabase = useSupabaseClient<Database>()
  let realtimeChannel: RealtimeChannel | null = null

  function syncSharedStates() {
    activeConsultationStatus.value = sessionStatus.value
    activeConsultationAiPaused.value = isAiPaused.value
    consultationEscalating.value = escalating.value
  }

  function cleanupRealtimeChannel() {
    if (realtimeChannel) {
      void supabase.removeChannel(realtimeChannel)
      realtimeChannel = null
    }
  }

  function subscribeToConsultationRealtime(targetId: string) {
    if (!import.meta.client) return
    cleanupRealtimeChannel()

    realtimeChannel = supabase
      .channel(`consultation-session-${targetId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'consultation_messages',
          filter: `consultation_id=eq.${targetId}`,
        },
        (payload) => {
          const record = payload.new as {
            id?: string
            role?: string
            content?: string
            is_temporary_advice?: boolean
            verification_status?: string
          }
          if (!record?.content || record.role !== 'guru_bk') return

          const alreadyExists = record.id
            ? messages.value.some((m) => m.id === record.id)
            : false
          if (alreadyExists) return

          messages.value.push({
            id: record.id,
            role: 'guru_bk',
            content: record.content,
            isTemporaryAdvice: false,
            verificationStatus: record.verification_status || 'verified',
          })
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'career_consultations',
          filter: `id=eq.${targetId}`,
        },
        (payload) => {
          const updated = payload.new as {
            status?: string
            is_ai_paused?: boolean
            urgency?: string
          }
          if (typeof updated.status === 'string') {
            sessionStatus.value = updated.status
            if (
              updated.status === 'pending_bk' ||
              updated.status === 'bk_takeover' ||
              updated.status === 'verified_bk'
            ) {
              escalatedToBk.value = true
            }
          }
          if (typeof updated.is_ai_paused === 'boolean') {
            isAiPaused.value = updated.is_ai_paused
          }
          if (typeof updated.urgency === 'string') {
            sessionUrgency.value = updated.urgency
          }
          syncSharedStates()
        },
      )
      .subscribe()
  }

  watch(consultationId, (newId) => {
    if (newId) {
      subscribeToConsultationRealtime(newId)
    } else {
      cleanupRealtimeChannel()
    }
  })

  /** Load an existing consultation session by ID from the database. */
  async function loadExistingSession(
    existingId: string,
  ): Promise<LoadedConsultationMeta | null> {
    resumeLoading.value = true
    errorMessage.value = null
    try {
      const data = await authFetch<{
        id: string
        title: string
        status?: string
        session_type?: string
        urgency?: string
        is_ai_paused?: boolean
        escalated_at?: string | null
        created_at: string
        messages: Array<{
          id?: string
          role: string
          content: string
          is_temporary_advice?: boolean
          verification_status?: string
        }>
      }>(`/api/history/consultations/${existingId}`)

      if (data?.id) {
        consultationId.value = data.id
        sessionStatus.value = data.status || 'ai_draft'
        isAiPaused.value = Boolean(data.is_ai_paused || data.status === 'bk_takeover')
        sessionUrgency.value = data.urgency || 'low'
        escalatedToBk.value =
          data.status === 'pending_bk' ||
          data.status === 'bk_takeover' ||
          data.status === 'verified_bk' ||
          Boolean(data.escalated_at)
        syncSharedStates()

        messages.value = (data.messages || []).map((m) => ({
          id: m.id,
          role:
            m.role === 'guru_bk'
              ? 'guru_bk'
              : m.role === 'assistant'
                ? 'assistant'
                : 'user',
          content: m.content,
          isTemporaryAdvice: m.is_temporary_advice,
          verificationStatus: m.verification_status,
        }))

        return {
          id: data.id,
          title: data.title,
          status: data.status,
          session_type: data.session_type,
          urgency: data.urgency,
          is_ai_paused: data.is_ai_paused,
          escalated_at: data.escalated_at,
          created_at: data.created_at,
        }
      }
      return null
    } catch (err: unknown) {
      console.error('[useAIConsultation] Failed to load session:', err)
      errorMessage.value = 'Gagal memuat riwayat percakapan.'
      return null
    } finally {
      resumeLoading.value = false
    }
  }

  function handlePromptSelect(text: string) {
    userInput.value = text
    void sendMessage()
  }

  /** Manually escalate current consultation session to Guru BK queue (`POST /api/consultations/[id]/escalate`). */
  async function escalateToBk(reason?: string): Promise<EscalationActionResult> {
    if (!consultationId.value) {
      const msg =
        'Kirim minimal 1 pesan terlebih dahulu agar sesi ini dapat langsung dihubungkan ke antrean Guru BK.'
      escalationMessage.value = msg
      return { ok: false, needsMessage: true, message: msg }
    }

    if (escalating.value) {
      return { ok: false, message: 'Sedang memproses eskalasi ke Guru BK...' }
    }

    escalating.value = true
    syncSharedStates()

    try {
      const data = await authFetch<EscalateApiResponse>(
        `/api/consultations/${consultationId.value}/escalate`,
        {
          method: 'POST',
          body: reason ? { reason } : {},
        },
      )

      sessionStatus.value = data.status || 'pending_bk'
      sessionUrgency.value = data.urgency || 'medium'
      isAiPaused.value = Boolean(data.is_ai_paused || data.status === 'bk_takeover')
      escalatedToBk.value = true

      const msg =
        data.status === 'bk_takeover'
          ? 'Sesi ini sudah diambil alih langsung oleh Guru BK sekolahmu.'
          : data.alreadyEscalated
            ? 'Sesi ini sudah masuk antrean tinjauan Guru BK. Guru BK sekolahmu akan segera menindaklanjuti.'
            : 'Sesi berhasil dihubungkan ke antrean Guru BK! Transkrip percakapan siap ditinjau dan divalidasi oleh Guru BK sekolahmu.'

      escalationMessage.value = msg
      return {
        ok: true,
        alreadyEscalated: data.alreadyEscalated,
        message: msg,
      }
    } catch (err: unknown) {
      console.error('[useAIConsultation] Escalation error:', err)
      const msg =
        'Gagal menghubungkan sesi ke antrean Guru BK. Silakan coba lagi beberapa saat.'
      escalationMessage.value = msg
      return { ok: false, message: msg }
    } finally {
      escalating.value = false
      syncSharedStates()
    }
  }

  async function sendMessage() {
    const text = userInput.value.trim()
    if (!text || loading.value) return

    messages.value.push({ role: 'user', content: text })
    userInput.value = ''
    loading.value = true

    if (textareaRef.value) {
      textareaRef.value.style.height = 'auto'
    }

    try {
      const history = messages.value.map((m) => ({
        role: m.role,
        content: m.content,
      }))

      const data = await authFetch<ConsultationApiResponse>(endpoint, {
        method: 'POST',
        body: {
          message: text,
          history: history.slice(0, -1),
          consultationId: consultationId.value,
        },
      })

      if (data?.consultationId && !consultationId.value) {
        consultationId.value = data.consultationId
      }

      if (data?.status) {
        sessionStatus.value = data.status
      }
      if (data?.urgency) {
        sessionUrgency.value = data.urgency
      }

      // Guardrail: when Guru BK took over (`is_ai_paused`), do NOT append an AI reply bubble
      if (data?.aiPaused) {
        isAiPaused.value = true
        escalatedToBk.value = true
        escalationMessage.value =
          'Pesanmu sudah tersimpan dan diteruskan langsung kepada Guru BK. Balasan AI sedang dijeda selama sesi didampingi Guru BK.'
        errorMessage.value = null
        syncSharedStates()
        return
      }

      isAiPaused.value = false

      if (data?.escalatedToBk) {
        escalatedToBk.value = true
        if (data.urgency === 'high') {
          escalationMessage.value =
            'Sistem mendeteksi kebutuhan pendampingan prioritas. Sesi ini otomatis diteruskan ke antrean Guru BK agar segera ditinjau.'
        }
      }

      messages.value.push({
        role: 'assistant',
        content: data?.reply || 'Maaf, terjadi kesalahan. Silakan coba lagi.',
        isTemporaryAdvice: data?.isTemporaryAdvice ?? true,
        verificationStatus: 'unverified',
      })
      errorMessage.value = null
      syncSharedStates()
    } catch (err: unknown) {
      console.error('Chat error:', err)
      const statusCode =
        typeof err === 'object' && err !== null
          ? Number(
              (err as { statusCode?: unknown; status?: unknown }).statusCode ||
                (err as { status?: unknown }).status ||
                500,
            )
          : 500
      let userMessage = 'Maaf, terjadi kesalahan koneksi. Silakan coba lagi.'

      if (statusCode === 503) {
        userMessage =
          'Layanan AI saat ini sedang sibuk. Mohon tunggu beberapa saat dan coba lagi.'
      } else if (statusCode === 429) {
        userMessage = 'Mohon tunggu sebentar, sistem sedang sibuk. Silakan coba lagi.'
      } else if (statusCode === 401) {
        userMessage = 'Sesi Anda telah berakhir. Silakan login kembali.'
      }

      errorMessage.value = userMessage
      messages.value.push({
        role: 'assistant',
        content: userMessage,
        isTemporaryAdvice: true,
      })
    } finally {
      loading.value = false
    }
  }

  function autoResize(e: Event) {
    const el = e.target as HTMLTextAreaElement
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
  }

  onUnmounted(() => {
    cleanupRealtimeChannel()
    activeConsultationStatus.value = 'ai_draft'
    activeConsultationAiPaused.value = false
    consultationEscalating.value = false
  })

  return {
    messages,
    userInput,
    loading,
    resumeLoading,
    errorMessage,
    textareaRef,
    consultationId,
    sessionStatus,
    isAiPaused,
    sessionUrgency,
    escalatedToBk,
    escalating,
    escalationMessage,
    handlePromptSelect,
    sendMessage,
    escalateToBk,
    autoResize,
    loadExistingSession,
  }
}

export interface FeedbackItem {
  question: string
  score: number
  comment: string
}
export interface EvaluationResult {
  overallScore: number
  feedback: FeedbackItem[]
  summary: string
}

export function useAIInterview(startEndpoint: string, evaluateEndpoint: string) {
  const stage = ref<'setup' | 'interview' | 'results'>('setup')
  const setupForm = reactive({ role: '', difficulty: '' })

  const questions = ref<string[]>([])
  const answers = ref<string[]>([])
  const currentIndex = ref(0)
  const results = ref<EvaluationResult | null>(null)

  const timeLeft = ref(180)
  let timerInterval: ReturnType<typeof setInterval> | null = null

  const startingInterview = ref(false)
  const evaluating = ref(false)
  const isError = ref(false)
  const interviewId = ref<string | null>(null)
  const errorMessage = ref<string | null>(null)

  const { authFetch } = useAuthFetch()

  const allAnswered = computed(() =>
    answers.value.every((a) => typeof a === 'string' && a.trim().length > 0),
  )

  function startTimer() {
    timeLeft.value = 180
    if (timerInterval) clearInterval(timerInterval)
    timerInterval = setInterval(() => {
      timeLeft.value--
      if (timeLeft.value <= 0) {
        if (currentIndex.value < questions.value.length - 1) {
          currentIndex.value++
          timeLeft.value = 180
        } else {
          if (timerInterval) clearInterval(timerInterval)
          void submitInterview()
        }
      }
    }, 1000)
  }

  watch(currentIndex, () => {
    timeLeft.value = 180
  })

  async function startInterview() {
    startingInterview.value = true
    errorMessage.value = null
    isError.value = false
    try {
      const data = await authFetch<{
        questions: string[]
        interviewId: string | null
      }>(startEndpoint, {
        method: 'POST',
        body: {
          role: setupForm.role,
          difficulty: setupForm.difficulty,
        },
      })
      if (data?.questions?.length) {
        questions.value = data.questions
        answers.value = new Array(data.questions.length).fill('')
        currentIndex.value = 0
        interviewId.value = data.interviewId || null
        stage.value = 'interview'
        startTimer()
      } else {
        errorMessage.value = 'Gagal mendapatkan pertanyaan. Silakan coba lagi.'
        isError.value = true
      }
    } catch (err: unknown) {
      console.error('Failed to start interview:', err)
      const statusCode =
        typeof err === 'object' && err !== null
          ? Number(
              (err as { statusCode?: unknown; status?: unknown }).statusCode ||
                (err as { status?: unknown }).status ||
                500,
            )
          : 500
      if (statusCode === 503) {
        errorMessage.value =
          'Layanan AI saat ini sedang sibuk. Mohon tunggu beberapa saat dan coba lagi.'
      } else if (statusCode === 429) {
        errorMessage.value =
          'Mohon tunggu sebentar, sistem sedang sibuk. Silakan coba lagi.'
      } else if (statusCode === 401) {
        errorMessage.value = 'Sesi Anda telah berakhir. Silakan login kembali.'
      } else {
        errorMessage.value = 'Gagal memulai wawancara. Silakan coba lagi.'
      }
      isError.value = true
    } finally {
      startingInterview.value = false
    }
  }

  async function submitInterview() {
    if (evaluating.value) return

    if (timerInterval) clearInterval(timerInterval)
    evaluating.value = true
    errorMessage.value = null
    isError.value = false
    stage.value = 'results'

    try {
      const data = await authFetch<EvaluationResult>(evaluateEndpoint, {
        method: 'POST',
        body: {
          questions: questions.value,
          answers: answers.value,
          role: setupForm.role,
          interviewId: interviewId.value,
        },
      })

      if (data && data.overallScore !== undefined && data.feedback) {
        results.value = data
        isError.value = false
      } else {
        console.error('Evaluation returned invalid data:', data)
        errorMessage.value = 'Hasil evaluasi tidak lengkap. Silakan coba lagi.'
        isError.value = true
      }
    } catch (err: unknown) {
      console.error('Failed to evaluate:', err)
      const statusCode =
        typeof err === 'object' && err !== null
          ? Number(
              (err as { statusCode?: unknown; status?: unknown }).statusCode ||
                (err as { status?: unknown }).status ||
                500,
            )
          : 500
      if (statusCode === 503) {
        errorMessage.value =
          'Layanan AI saat ini sedang sibuk. Mohon tunggu beberapa saat dan coba lagi.'
      } else if (statusCode === 429) {
        errorMessage.value =
          'Mohon tunggu sebentar, sistem sedang sibuk. Silakan coba lagi.'
      } else {
        errorMessage.value = 'Gagal mengevaluasi jawaban. Silakan coba lagi.'
      }
      isError.value = true
    } finally {
      evaluating.value = false
    }
  }

  /** Retry evaluation after a failure, without resetting the interview. */
  async function retryEvaluation() {
    isError.value = false
    errorMessage.value = null
    await submitInterview()
  }

  function resetInterview() {
    stage.value = 'setup'
    setupForm.role = ''
    setupForm.difficulty = ''
    questions.value = []
    answers.value = []
    currentIndex.value = 0
    results.value = null
    timeLeft.value = 180
    interviewId.value = null
    isError.value = false
    errorMessage.value = null
    if (timerInterval) clearInterval(timerInterval)
  }

  onUnmounted(() => {
    if (timerInterval) clearInterval(timerInterval)
  })

  return {
    stage,
    setupForm,
    questions,
    answers,
    currentIndex,
    results,
    timeLeft,
    startingInterview,
    evaluating,
    isError,
    interviewId,
    errorMessage,
    allAnswered,
    startInterview,
    submitInterview,
    retryEvaluation,
    resetInterview,
  }
}
