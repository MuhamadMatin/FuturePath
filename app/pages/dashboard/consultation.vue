<template>
  <div class="max-w-4xl mx-auto space-y-6 animate-fade-in">
    <div class="flex items-start justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-1">Konsultasi Karir AI</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400">Tanyakan apapun tentang karir, jurusan, atau dunia kerja. AI siap membantumu!</p>
      </div>
      <NuxtLink to="/dashboard/history/consultations" class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-900 dark:bg-dark-card dark:border-dark-border dark:text-slate-300 dark:hover:bg-dark-hover dark:hover:text-white transition-all shadow-sm">
        <svg class="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        Riwayat Konsultasi
      </NuxtLink>
    </div>

    <div v-if="messages.length === 0" class="space-y-6">
      <UiGlassCard class="p-8 text-center">
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-sky-500/20">
          <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
        </div>
        <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-2">Halo! Saya Konsultan Karir AI-mu 🎓</h2>
        <p class="text-slate-500 dark:text-slate-400 max-w-lg mx-auto text-sm">Saya di sini untuk membantu kamu memahami pilihan karir, memberikan saran jurusan kuliah, atau mempersiapkan langkahmu setelah lulus. Mulai dengan memilih topik di bawah atau tulis pertanyaanmu sendiri.</p>
      </UiGlassCard>
      <div>
        <p class="text-sm font-medium text-slate-600 dark:text-slate-400 mb-3">💡 Coba tanyakan:</p>
        <div class="flex flex-wrap gap-2"><SuggestedPrompt v-for="prompt in suggestedPrompts" :key="prompt" :text="prompt" @select="handlePromptSelect" /></div>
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
          <UiGlassCard class="p-5 max-w-[90%]">
            <div class="flex items-center gap-2 mb-3">
              <div class="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
                <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
              </div>
              <span class="text-xs font-semibold text-sky-600 dark:text-sky-400">Konsultan AI</span>
            </div>
            <div class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{{ msg.content }}</div>
          </UiGlassCard>
        </div>
      </div>

      <div v-if="loading" class="mb-4">
        <UiGlassCard class="p-5 max-w-[60%]">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
              <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" /></svg>
            </div>
            <span class="text-xs font-semibold text-sky-600 dark:text-sky-400">Konsultan AI</span>
          </div>
          <div class="flex items-center gap-1.5">
            <div class="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style="animation-delay: 0ms" />
            <div class="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style="animation-delay: 150ms" />
            <div class="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style="animation-delay: 300ms" />
          </div>
        </UiGlassCard>
      </div>
    </div>

    <UiGlassCard class="p-4 sticky bottom-4">
      <form @submit.prevent="sendMessage" class="flex gap-3">
        <textarea v-model="userInput" class="flex-1 min-h-[48px] max-h-[120px] w-full px-4 py-3 rounded-xl bg-white dark:bg-dark-card border-2 border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-sky-400 dark:focus:border-sky-500 focus:ring-4 focus:ring-sky-100 dark:focus:ring-sky-900/40 transition-all duration-200 resize-none" placeholder="Tulis pertanyaan tentang karirmu..." rows="1" :disabled="loading" @keydown.enter.exact.prevent="sendMessage" @input="autoResize" ref="textareaRef" />
        <UiBaseButton type="submit" :disabled="!userInput.trim() || loading" class="!px-4 !py-3 self-end">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>
        </UiBaseButton>
      </form>
    </UiGlassCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: ['auth'] })
useSeoMeta({
  title: 'Konsultasi Karir - Ngobrol Santai Soal Masa Depan | FuturePath',
  description: 'Tanya-tanya soal jurusan kuliah, prospek kerja, atau kebingungan karirmu di sini. Bebas cerita apa aja soal rencana masa depan.',
})
interface Message { role: 'user' | 'assistant'; content: string }
const messages = ref<Message[]>([])
const userInput = ref('')
const loading = ref(false)
const textareaRef = ref<HTMLTextAreaElement>()
const consultationId = ref<string | null>(null)
const { authFetch } = useAuthFetch()
const suggestedPrompts = [ 'Saya lulusan RPL, enaknya kerja apa ya?', 'Bedanya kuliah Informatika dan langsung kerja?', 'Saya bingung milih jalur programmer atau networking', 'Tips mempersiapkan CV untuk fresh graduate', 'Skill apa yang paling dicari di 2026?', 'Bagaimana cara memulai karir di bidang data science?' ]
function handlePromptSelect(text: string) { userInput.value = text; sendMessage() }
async function sendMessage() {
  const text = userInput.value.trim()
  if (!text || loading.value) return
  messages.value.push({ role: 'user', content: text })
  userInput.value = ''
  loading.value = true
  if (textareaRef.value) textareaRef.value.style.height = 'auto'
  try {
    const history = messages.value.map((m) => ({ role: m.role, content: m.content }))
    const data = await authFetch<{ reply: string; consultationId: string | null }>('/api/chat', {
      method: 'POST',
      body: { message: text, history: history.slice(0, -1), consultationId: consultationId.value },
    })
    // Simpan consultationId dari response pertama agar pesan berikutnya masuk sesi yang sama
    if (data?.consultationId && !consultationId.value) {
      consultationId.value = data.consultationId
    }
    messages.value.push({ role: 'assistant', content: data?.reply || 'Maaf, terjadi kesalahan. Silakan coba lagi.' })
  } catch {
    messages.value.push({ role: 'assistant', content: 'Maaf, terjadi kesalahan koneksi. Silakan coba lagi.' })
  } finally {
    loading.value = false
  }
}
function autoResize(e: Event) { const el = e.target as HTMLTextAreaElement; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 120) + 'px' }
</script>
