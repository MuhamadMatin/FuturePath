import { GEMINI_PROMPT_CONSULTANT } from '../../utils/prompts'
import { handleConsultationChat } from '../../utils/consultationAi'

export default defineEventHandler(async (event) => {
  return await handleConsultationChat(event, {
    sessionType: 'karir',
    defaultTopicCategory: 'karir',
    systemPrompt: GEMINI_PROMPT_CONSULTANT,
    logLabel: 'Career Consultation',
  })
})
