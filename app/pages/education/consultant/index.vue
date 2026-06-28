<template>
  <div class="h-[calc(100vh-6rem)] lg:h-[calc(100vh-4rem)] flex flex-col animate-fade-in gap-4 max-w-4xl mx-auto w-full">
    <div class="flex items-start justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-1">Konsultasi Pendidikan</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">Bingung pilih lanjut studi, kursus, atau langsung kerja? Diskusikan di sini.</p>
      </div>
      <NuxtLink to="/education/consultant/history" class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-900 dark:bg-[#191919] dark:border-neutral-800 dark:text-slate-300 dark:hover:bg-neutral-800 dark:hover:text-white transition-all shadow-sm">
        <svg class="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        Riwayat
      </NuxtLink>
    </div>

    <div class="flex-1 flex flex-col overflow-hidden p-0 bg-white dark:bg-[#191919] border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-sm">
      <div class="flex-1 overflow-y-auto p-6 space-y-6">
        <div v-if="messages.length === 0" class="space-y-6 h-full flex flex-col items-center justify-center">
          <div class="p-8 text-center max-w-lg">
            <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-sky-500/20">
              <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" /></svg>
            </div>
            <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-2">Halo {{ userName }}! Pilih Jalur Masa Depanmu 🚀</h2>
            <p class="text-slate-500 dark:text-slate-400 mx-auto text-sm">Mari bedah pro & kontra antara lanjut studi, ikut kursus, atau langsung bekerja. Saya akan membantumu mengambil keputusan berdasarkan minat dan realita.</p>
          </div>
          <div class="w-full">
            <p class="text-sm font-medium text-slate-600 dark:text-slate-400 mb-3 text-center">💡 Coba tanyakan:</p>
            <div class="flex flex-wrap justify-center gap-2"><SuggestedPrompt v-for="prompt in suggestedPrompts" :key="prompt" :text="prompt" @select="handlePromptSelect" /></div>
          </div>
        </div>

        <div v-if="messages.length > 0" class="space-y-4">
          <div v-for="(msg, i) in messages" :key="i" class="animate-slide-up">
            <div v-if="msg.role === 'user'" class="flex justify-end mb-4">
              <div class="bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-2xl rounded-tr-md px-5 py-3 max-w-[80%] shadow-md">
                <p class="text-sm leading-relaxed whitespace-pre-wrap">{{ msg.content }}</p>
              </div>
            </div>
            <div v-else class="mb-4">
              <div class="p-5 max-w-[90%] bg-slate-50 dark:bg-neutral-800/50 border border-slate-100 dark:border-neutral-800 rounded-2xl rounded-tl-md">
                <div class="flex items-center gap-2 mb-3">
                  <div class="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
                    <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" /></svg>
                  </div>
                  <span class="text-xs font-semibold text-sky-600 dark:text-sky-400">Konsultan Pendidikan AI</span>
                </div>
                <div class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{{ msg.content }}</div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="loading" class="mb-4">
          <div class="p-5 max-w-[60%] bg-slate-50 dark:bg-neutral-800/50 border border-slate-100 dark:border-neutral-800 rounded-2xl rounded-tl-md">
            <div class="flex items-center gap-2 mb-3">
              <div class="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
                <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" /></svg>
              </div>
              <span class="text-xs font-semibold text-sky-600 dark:text-sky-400">Konsultan Pendidikan AI</span>
            </div>
            <div class="flex items-center gap-1.5">
              <div class="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style="animation-delay: 0ms" />
              <div class="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style="animation-delay: 150ms" />
              <div class="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style="animation-delay: 300ms" />
            </div>
          </div>
        </div>
      </div>

      <div class="p-4 bg-slate-50 dark:bg-neutral-900/50 border-t border-slate-200 dark:border-neutral-800 shrink-0">
        <form @submit.prevent="sendMessage" class="flex gap-3">
          <textarea v-model="userInput" class="flex-1 min-h-[48px] max-h-[120px] w-full px-4 py-3 rounded-xl bg-white dark:bg-[#191919] border-2 border-slate-200 dark:border-neutral-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 focus:ring-4 focus:ring-sky-100 dark:focus:ring-sky-900/40 transition-all duration-200 resize-none" placeholder="Tulis pertimbanganmu soal kuliah/kerja..." rows="1" :disabled="loading" @keydown.enter.exact.prevent="sendMessage" @input="autoResize" ref="textareaRef" />
          <UiBaseButton type="submit" :disabled="!userInput.trim() || loading" class="!px-4 !py-3 self-end">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>
          </UiBaseButton>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: ['auth'] })

useSeoMeta({
  title: 'Konsultasi Pendidikan - Kuliah vs Kerja | FuturePath',
  description: 'Bimbang memilih antara lanjut studi atau langsung terjun ke dunia kerja? Dapatkan saran objektif dari AI Konsultan Pendidikan kami.',
})

const { messages, userInput, loading, textareaRef, consultationId, handlePromptSelect, sendMessage, autoResize } = useAIConsultation('/api/education/consultations')
const { fetchProfile } = useProfile()
const { userName } = useGetUsername()

onMounted(() => {
  fetchProfile()
})

const suggestedPrompts = [
  'Lebih baik kuliah D3 IT atau bootcamp?',
  'Saya dari keluarga sederhana, apakah mending kerja dulu untuk ngumpulin uang kuliah?',
  'Apa bedanya jurusan Sistem Informasi dan Ilmu Komputer?',
  'Kalau jurusan TKJ mending lanjut kuliah atau kerja kantoran?'
]
</script>
