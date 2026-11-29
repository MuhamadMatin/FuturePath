import { GEMINI_PROMPT_EDUCATION_CONSULTANT } from '../../utils/prompts'
import { handleConsultationChat } from '../../utils/consultationAi'

export default defineEventHandler(async (event) => {
  return await handleConsultationChat(event, {
    sessionType: 'pendidikan',
    defaultTopicCategory: 'pendidikan',
    titlePrefix: '[Pendidikan]',
    systemPrompt: GEMINI_PROMPT_EDUCATION_CONSULTANT,
    logLabel: 'Education Consultation',
  })
})
