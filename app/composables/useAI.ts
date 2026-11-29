import { ref, reactive, computed, onUnmounted, watch } from 'vue'

export interface ChatMessage {
  role: 'user' | 'assistant' | 'guru_bk'
  content: string
}

export interface LoadedConsultationMeta {
  id: string
  title: string
  status?: string
  created_at: string
}

export function useAIConsultation(endpoint: string) {
  const messages = ref<ChatMessage[]>([])
  const userInput = ref('')
  const loading = ref(false)
  const resumeLoading = ref(false)
  const errorMessage = ref<string | null>(null)
  const textareaRef = ref<HTMLTextAreaElement>()
  const consultationId = ref<string | null>(null)
  
  const { authFetch } = useAuthFetch()

  /** Load an existing consultation session by ID from the database. */
  async function loadExistingSession(existingId: string): Promise<LoadedConsultationMeta | null> {
    resumeLoading.value = true
    errorMessage.value = null
    try {
      const data = await authFetch<{
        id: string
        title: string
        status?: string
        created_at: string
        messages: Array<{ role: string; content: string }>
      }>(`/api/history/consultations/${existingId}`)

      if (data?.id) {
        consultationId.value = data.id
        messages.value = (data.messages || []).map((m) => ({
          role:
            m.role === 'guru_bk'
              ? 'guru_bk'
              : m.role === 'assistant'
                ? 'assistant'
                : 'user',
          content: m.content,
        }))
        return {
          id: data.id,
          title: data.title,
          status: data.status,
          created_at: data.created_at,
        }
      }
      return null
    } catch (err) {
      console.error('[useAIConsultation] Failed to load session:', err)
      errorMessage.value = 'Gagal memuat riwayat percakapan.'
      return null
    } finally {
      resumeLoading.value = false
    }
  }

  function handlePromptSelect(text: string) {
    userInput.value = text
    sendMessage()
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
      const history = messages.value.map((m) => ({ role: m.role, content: m.content }))
      const data = await authFetch<{ reply: string; consultationId: string | null }>(endpoint, {
        method: 'POST',
        body: { 
          message: text, 
          history: history.slice(0, -1), 
          consultationId: consultationId.value 
        },
      })

      if (data?.consultationId && !consultationId.value) {
        consultationId.value = data.consultationId
      }

      messages.value.push({
        role: 'assistant',
        content: data?.reply || 'Maaf, terjadi kesalahan. Silakan coba lagi.'
      })
      errorMessage.value = null
    } catch (err: any) {
      console.error('Chat error:', err)
      const statusCode = err?.statusCode || err?.status || 500
      let userMessage = 'Maaf, terjadi kesalahan koneksi. Silakan coba lagi.'
      
      if (statusCode === 503) {
        userMessage = 'Layanan AI saat ini sedang sibuk. Mohon tunggu beberapa saat dan coba lagi.'
      } else if (statusCode === 429) {
        userMessage = 'Mohon tunggu sebentar, sistem sedang sibuk. Silakan coba lagi.'
      } else if (statusCode === 401) {
        userMessage = 'Sesi Anda telah berakhir. Silakan login kembali.'
      }
      
      errorMessage.value = userMessage
      messages.value.push({ role: 'assistant', content: userMessage })
    } finally {
      loading.value = false
    }
  }

  function autoResize(e: Event) {
    const el = e.target as HTMLTextAreaElement
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 120) + 'px'
  }

  return {
    messages,
    userInput,
    loading,
    resumeLoading,
    errorMessage,
    textareaRef,
    consultationId,
    handlePromptSelect,
    sendMessage,
    autoResize,
    loadExistingSession,
  }
}

export interface FeedbackItem { question: string; score: number; comment: string }
export interface EvaluationResult { overallScore: number; feedback: FeedbackItem[]; summary: string }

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
  
  const allAnswered = computed(() => answers.value.every((a) => typeof a === 'string' && a.trim().length > 0))

  function startTimer() { 
    timeLeft.value = 180; 
    if (timerInterval) clearInterval(timerInterval); 
    timerInterval = setInterval(() => { 
      timeLeft.value--; 
      if (timeLeft.value <= 0) { 
        if (currentIndex.value < questions.value.length - 1) { 
          currentIndex.value++; 
          timeLeft.value = 180 
        } else { 
          if (timerInterval) clearInterval(timerInterval); 
          submitInterview() 
        } 
      } 
    }, 1000) 
  }

  watch(currentIndex, () => { timeLeft.value = 180 })

  async function startInterview() {
    startingInterview.value = true
    errorMessage.value = null
    isError.value = false
    try {
      const data = await authFetch<{ questions: string[]; interviewId: string | null }>(startEndpoint, {
        method: 'POST',
        body: { 
          role: setupForm.role, 
          difficulty: setupForm.difficulty 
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
    } catch (err: any) {
      console.error('Failed to start interview:', err)
      const statusCode = err?.statusCode || err?.status || 500
      if (statusCode === 503) {
        errorMessage.value = 'Layanan AI saat ini sedang sibuk. Mohon tunggu beberapa saat dan coba lagi.'
      } else if (statusCode === 429) {
        errorMessage.value = 'Mohon tunggu sebentar, sistem sedang sibuk. Silakan coba lagi.'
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
    // Guard against double submission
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
          interviewId: interviewId.value 
        },
      })
      
      if (data && data.overallScore !== undefined && data.feedback) { 
        results.value = data
        isError.value = false
      } else {
        // Data returned but malformed
        console.error('Evaluation returned invalid data:', data)
        errorMessage.value = 'Hasil evaluasi tidak lengkap. Silakan coba lagi.'
        isError.value = true
      }
    } catch (err: any) {
      console.error('Failed to evaluate:', err)
      const statusCode = err?.statusCode || err?.status || 500
      if (statusCode === 503) {
        errorMessage.value = 'Layanan AI saat ini sedang sibuk. Mohon tunggu beberapa saat dan coba lagi.'
      } else if (statusCode === 429) {
        errorMessage.value = 'Mohon tunggu sebentar, sistem sedang sibuk. Silakan coba lagi.'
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
    stage.value = 'setup'; 
    setupForm.role = ''; 
    setupForm.difficulty = ''; 
    questions.value = []; 
    answers.value = []; 
    currentIndex.value = 0; 
    results.value = null; 
    timeLeft.value = 180; 
    interviewId.value = null; 
    isError.value = false;
    errorMessage.value = null;
    if (timerInterval) clearInterval(timerInterval) 
  }

  onUnmounted(() => { if (timerInterval) clearInterval(timerInterval) })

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
    resetInterview
  }
}

