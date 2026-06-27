<template>
  <div class="max-w-4xl mx-auto animate-fade-in">
    <div v-if="stage === 'setup'" class="space-y-6">
      <div class="flex items-start justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-1">Simulasi Wawancara Kerja</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400">Latih kemampuan wawancaramu dengan pertanyaan realistis dari AI.</p>
        </div>
        <NuxtLink to="/dashboard/history/interviews" class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-900 dark:bg-dark-card dark:border-dark-border dark:text-slate-300 dark:hover:bg-dark-hover dark:hover:text-white transition-all shadow-sm">
          <svg class="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Riwayat Wawancara
        </NuxtLink>
      </div>

      <UiGlassCard class="p-8">
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-sky-500/20">
          <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
        </div>
        <h2 class="text-xl font-bold text-slate-900 dark:text-white text-center mb-6">Pilih Skenario Wawancara</h2>
        <div class="space-y-5 max-w-md mx-auto">
          <div>
            <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Posisi yang dilamar</label>
            <select v-model="setupForm.role" class="w-full px-4 py-3 rounded-xl bg-white dark:bg-dark-card border-2 border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 focus:ring-4 focus:ring-sky-100 dark:focus:ring-sky-900/40 transition-all duration-200">
              <option value="" disabled>Pilih posisi...</option>
              <option v-for="role in roles" :key="role" :value="role">{{ role }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Tingkat kesulitan</label>
            <div class="grid grid-cols-3 gap-3">
              <button v-for="diff in difficulties" :key="diff.value" :class="['py-3 px-4 rounded-xl text-sm font-medium border-2 transition-all duration-200', setupForm.difficulty === diff.value ? 'border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-600' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-dark-border dark:bg-dark-card dark:text-slate-400 dark:hover:border-slate-500']" @click="setupForm.difficulty = diff.value">{{ diff.label }}</button>
            </div>
          </div>
          <UiBaseButton :disabled="!setupForm.role || !setupForm.difficulty || startingInterview" class="w-full !py-4 text-base mt-4" @click="startInterview">
            <svg v-if="startingInterview" class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" /><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
            {{ startingInterview ? 'Menyiapkan pertanyaan...' : 'Mulai Wawancara 🚀' }}
          </UiBaseButton>
        </div>
      </UiGlassCard>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <UiGlassCard class="p-4 text-center"><p class="text-2xl font-bold text-sky-600 dark:text-sky-400 mb-1">5</p><p class="text-xs text-slate-500 dark:text-slate-400">Pertanyaan per sesi</p></UiGlassCard>
        <UiGlassCard class="p-4 text-center"><p class="text-2xl font-bold text-sky-600 dark:text-sky-400 mb-1">3:00</p><p class="text-xs text-slate-500 dark:text-slate-400">Menit per jawaban</p></UiGlassCard>
        <UiGlassCard class="p-4 text-center"><p class="text-2xl font-bold text-sky-600 dark:text-sky-400 mb-1">AI</p><p class="text-xs text-slate-500 dark:text-slate-400">Evaluasi otomatis</p></UiGlassCard>
      </div>
    </div>

    <div v-else-if="stage === 'interview'" class="space-y-6">
      <InterviewQuestion :question="questions[currentIndex]" :question-number="currentIndex + 1" :total-questions="questions.length" :time-left="timeLeft" v-model="answers[currentIndex]" />
      <div class="flex items-center justify-between max-w-2xl mx-auto">
        <UiBaseButton v-if="currentIndex > 0" variant="secondary" class="!py-2.5" @click="currentIndex--">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          Sebelumnya
        </UiBaseButton>
        <div v-else />
        <UiBaseButton v-if="currentIndex < questions.length - 1" class="!py-2.5" :disabled="!answers[currentIndex]?.trim()" @click="currentIndex++">
          Selanjutnya
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
        </UiBaseButton>
        <button v-else :disabled="!allAnswered || evaluating" class="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/25 hover:shadow-xl active:scale-[0.98] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed" @click="submitInterview">
          <svg v-if="evaluating" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" /><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
          {{ evaluating ? 'Mengevaluasi...' : 'Selesai & Evaluasi ✨' }}
        </button>
      </div>
    </div>

    <div v-else-if="stage === 'results' && results" class="space-y-6">
      <div class="text-center mb-2">
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-1">Hasil Evaluasi Wawancara</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">Posisi: {{ setupForm.role }} · Kesulitan: {{ difficulties.find(d => d.value === setupForm.difficulty)?.label }}</p>
      </div>
      <ScoreCard :score="results.overallScore" title="Skor Keseluruhan" />
      <UiGlassCard class="p-6">
        <h3 class="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <svg class="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" /></svg>
          Ringkasan
        </h3>
        <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{{ results.summary }}</p>
      </UiGlassCard>
      <div class="space-y-4">
        <h3 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <svg class="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>
          Detail per Pertanyaan
        </h3>
        <UiGlassCard v-for="(fb, i) in results.feedback" :key="i" class="p-5">
          <div class="flex items-start justify-between gap-4 mb-3">
            <h4 class="text-sm font-semibold text-slate-800 dark:text-slate-200"><span class="text-sky-600 dark:text-sky-400">Q{{ i + 1 }}.</span> {{ fb.question }}</h4>
            <span :class="['text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0', fb.score >= 80 ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' : fb.score >= 60 ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' : 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400']">{{ fb.score }}/100</span>
          </div>
          <p class="text-xs text-slate-400 dark:text-slate-500 mb-2 italic">"{{ answers[i] }}"</p>
          <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{{ fb.comment }}</p>
        </UiGlassCard>
      </div>
      <div class="text-center pt-4">
        <UiBaseButton @click="resetInterview">
          Coba Lagi
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" /></svg>
        </UiBaseButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: ['auth'] })
useSeoMeta({
  title: 'Simulasi Wawancara Kerja - Latihan Biar Nggak Gugup | FuturePath',
  description: 'Cobain simulasi interview kerja yang dirancang khusus buat anak SMA dan SMK. Latihan jawab pertanyaan hrd biar lebih pede pas panggilan kerja beneran.',
})
interface FeedbackItem { question: string; score: number; comment: string }
interface EvaluationResult { overallScore: number; feedback: FeedbackItem[]; summary: string }
const stage = ref<'setup' | 'interview' | 'results'>('setup')
const setupForm = reactive({ role: '', difficulty: '' })
const roles = ['Junior Web Developer', 'Junior Mobile Developer', 'Junior Data Analyst', 'IT Support / Helpdesk', 'Network Administrator', 'Junior UI/UX Designer', 'Quality Assurance (QA)', 'Digital Marketing Specialist']
const difficulties = [{ value: 'easy', label: 'Mudah' }, { value: 'medium', label: 'Sedang' }, { value: 'hard', label: 'Sulit' }]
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
const allAnswered = computed(() => answers.value.every((a) => a.trim().length > 0))
function startTimer() { timeLeft.value = 180; if (timerInterval) clearInterval(timerInterval); timerInterval = setInterval(() => { timeLeft.value--; if (timeLeft.value <= 0) { if (currentIndex.value < questions.value.length - 1) { currentIndex.value++; timeLeft.value = 180 } else { if (timerInterval) clearInterval(timerInterval); submitInterview() } } }, 1000) }
watch(currentIndex, () => { timeLeft.value = 180 })
async function startInterview() {
  startingInterview.value = true
  try {
    const data = await authFetch<{ questions: string[]; interviewId: string | null }>('/api/interview/start', {
      method: 'POST',
      body: { role: setupForm.role, difficulty: setupForm.difficulty },
    })
    if (data?.questions?.length) {
      questions.value = data.questions
      answers.value = new Array(data.questions.length).fill('')
      currentIndex.value = 0
      // Simpan interviewId agar bisa dikirim saat evaluasi
      interviewId.value = data.interviewId || null
      stage.value = 'interview'
      startTimer()
    }
  } catch (e) {
    console.error('Failed to start interview:', e)
  } finally {
    startingInterview.value = false
  }
}
async function submitInterview() {
  if (timerInterval) clearInterval(timerInterval)
  evaluating.value = true
  try {
    const data = await authFetch<EvaluationResult>('/api/interview/evaluate', {
      method: 'POST',
      body: { questions: questions.value, answers: answers.value, role: setupForm.role, interviewId: interviewId.value },
    })
    if (data) { results.value = data; stage.value = 'results' }
  } catch (e) {
    console.error('Failed to evaluate:', e)
  } finally {
    evaluating.value = false
  }
}
function resetInterview() { stage.value = 'setup'; setupForm.role = ''; setupForm.difficulty = ''; questions.value = []; answers.value = []; currentIndex.value = 0; results.value = null; timeLeft.value = 180; interviewId.value = null; if (timerInterval) clearInterval(timerInterval) }
onUnmounted(() => { if (timerInterval) clearInterval(timerInterval) })
</script>
