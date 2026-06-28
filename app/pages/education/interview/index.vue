<template>
  <div class="max-w-4xl mx-auto animate-fade-in">
    <div v-if="stage === 'setup'" class="space-y-6">
      <div class="flex items-start justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-1">Simulasi Wawancara Beasiswa</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400">Latih kemampuan wawancaramu untuk seleksi beasiswa studi.</p>
        </div>
        <NuxtLink to="/education/interview/history" class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-900 dark:bg-[#191919] dark:border-neutral-800 dark:text-slate-300 dark:hover:bg-neutral-800 dark:hover:text-white transition-all shadow-sm">
          <svg class="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Riwayat
        </NuxtLink>
      </div>

      <div class="p-8 bg-white dark:bg-[#191919] border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-sm">
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-sky-500/20">
          <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.636 50.636 0 00-2.658-.813A59.906 59.906 0 0112 3.493a59.903 59.903 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" /></svg>
        </div>
        <h2 class="text-xl font-bold text-slate-900 dark:text-white text-center mb-6">Halo {{ userName }}, Pilih Skenario Beasiswa</h2>
        <div class="space-y-5 max-w-md mx-auto">
          <div>
            <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Tujuan Beasiswa</label>
            <select v-model="setupForm.role" class="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#191919] border-2 border-slate-200 dark:border-neutral-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 focus:ring-4 focus:ring-sky-100 dark:focus:ring-sky-900/40 transition-all duration-200">
              <option value="" disabled>Pilih beasiswa...</option>
              <option v-for="scholarship in scholarships" :key="scholarship" :value="scholarship">{{ scholarship }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Tingkat Seleksi</label>
            <div class="grid grid-cols-3 gap-3">
              <button v-for="diff in difficulties" :key="diff.value" :class="['py-3 px-4 rounded-xl text-sm font-medium border-2 transition-all duration-200', setupForm.difficulty === diff.value ? 'border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-600' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-neutral-800 dark:bg-[#191919] dark:text-slate-400 dark:hover:border-neutral-600']" @click="setupForm.difficulty = diff.value">{{ diff.label }}</button>
            </div>
          </div>
          <UiBaseButton :disabled="!setupForm.role || !setupForm.difficulty || startingInterview" class="w-full !py-4 text-base mt-4" @click="startInterview">
            <svg v-if="startingInterview" class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" /><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
            {{ startingInterview ? 'Menyiapkan pertanyaan...' : 'Mulai Wawancara 🚀' }}
          </UiBaseButton>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="p-4 text-center bg-white dark:bg-[#191919] border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-sm"><p class="text-2xl font-bold text-sky-600 dark:text-sky-400 mb-1">5</p><p class="text-xs text-slate-500 dark:text-slate-400">Pertanyaan per sesi</p></div>
        <div class="p-4 text-center bg-white dark:bg-[#191919] border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-sm"><p class="text-2xl font-bold text-sky-600 dark:text-sky-400 mb-1">3:00</p><p class="text-xs text-slate-500 dark:text-slate-400">Menit per jawaban</p></div>
        <div class="p-4 text-center bg-white dark:bg-[#191919] border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-sm"><p class="text-2xl font-bold text-sky-600 dark:text-sky-400 mb-1">AI</p><p class="text-xs text-slate-500 dark:text-slate-400">Evaluasi otomatis</p></div>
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
        <p class="text-sm text-slate-500 dark:text-slate-400">Beasiswa: {{ setupForm.role }} · Kesulitan: {{ difficulties.find(d => d.value === setupForm.difficulty)?.label }}</p>
      </div>
      <ScoreCard :score="results.overallScore" title="Skor Keseluruhan" />
      
      <div class="p-6 bg-white dark:bg-[#191919] border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-sm">
        <h3 class="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <svg class="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" /></svg>
          Ringkasan
        </h3>
        <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{{ results.summary }}</p>
      </div>
      
      <div class="space-y-4">
        <h3 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <svg class="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>
          Detail per Pertanyaan
        </h3>
        <div v-for="(fb, i) in results.feedback" :key="i" class="p-5 bg-white dark:bg-[#191919] border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-sm">
          <div class="flex items-start justify-between gap-4 mb-3">
            <h4 class="text-sm font-semibold text-slate-800 dark:text-slate-200"><span class="text-sky-600 dark:text-sky-400">Q{{ i + 1 }}.</span> {{ fb.question }}</h4>
            <span :class="['text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0', fb.score >= 80 ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' : fb.score >= 60 ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' : 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400']">{{ fb.score }}/100</span>
          </div>
          <p class="text-xs text-slate-400 dark:text-slate-500 mb-2 italic">"{{ answers[i] }}"</p>
          <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{{ fb.comment }}</p>
        </div>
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
  title: 'Simulasi Wawancara Beasiswa - Latihan Seleksi | FuturePath',
  description: 'Latihan wawancara khusus untuk seleksi beasiswa kuliah (KIP-K, Djarum, dll) biar makin percaya diri.',
})

const scholarships = [
  'Beasiswa KIP-Kuliah', 
  'Beasiswa Unggulan Kemdikbud', 
  'Beasiswa BCA', 
  'Beasiswa Djarum Plus', 
  'Beasiswa Perintis', 
  'Beasiswa BUMN',
  'Beasiswa Universitas Internal'
]
const difficulties = [
  { value: 'easy', label: 'Mudah' }, 
  { value: 'medium', label: 'Sedang' }, 
  { value: 'hard', label: 'Sulit' }
]

const {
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
} = useAIInterview('/api/education/interviews/start', '/api/education/interviews/evaluate')
const { fetchProfile } = useProfile()
const { userName } = useGetUsername()

onMounted(() => {
  fetchProfile()
})
</script>