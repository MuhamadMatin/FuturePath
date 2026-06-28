import { ref, reactive, computed, onUnmounted, watch } from 'vue'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export function useAIConsultation(endpoint: string) {
  const messages = ref<ChatMessage[]>([])
  const userInput = ref('')
  const loading = ref(false)
  const textareaRef = ref<HTMLTextAreaElement>()
  const consultationId = ref<string | null>(null)
  
  const { authFetch } = useAuthFetch()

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
    } catch (err: any) {
      console.error('Chat error:', err)
      if (err.statusCode && err.statusCode >= 400 && err.statusCode !== 429) {
        throw createError(err)
      }
      messages.value.push({
        role: 'assistant',
        content: err.statusCode === 429 
          ? 'Mohon tunggu sebentar, sistem sedang sibuk. Silakan coba lagi.' 
          : 'Maaf, terjadi kesalahan koneksi. Silakan coba lagi.'
      })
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
    textareaRef,
    consultationId,
    handlePromptSelect,
    sendMessage,
    autoResize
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
  const interviewId = ref<string | null>(null)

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
      }
    } catch (err: any) {
      console.error('Failed to start interview:', err)
      if (err.statusCode && err.statusCode >= 400 && err.statusCode !== 429) {
        throw createError(err)
      }
    } finally {
      startingInterview.value = false
    }
  }

  async function submitInterview() {
    if (timerInterval) clearInterval(timerInterval)
    evaluating.value = true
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
      if (data) { 
        results.value = data; 
        stage.value = 'results' 
      }
    } catch (err: any) {
      console.error('Failed to evaluate:', err)
      if (err.statusCode && err.statusCode >= 400 && err.statusCode !== 429) {
        throw createError(err) 
      }
    } finally {
      evaluating.value = false
    }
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
    interviewId,
    allAnswered,
    startInterview,
    submitInterview,
    resetInterview
  }
}
