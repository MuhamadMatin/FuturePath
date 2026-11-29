import { GEMINI_PROMPT_CURHAT } from '../../utils/prompts'
import { handleConsultationChat } from '../../utils/consultationAi'

export default defineEventHandler(async (event) => {
  return await handleConsultationChat(event, {
    sessionType: 'curhat',
    defaultTopicCategory: 'emosional',
    titlePrefix: '[Curhat]',
    systemPrompt: GEMINI_PROMPT_CURHAT,
    logLabel: 'Ruang Curhat',
  })
})
