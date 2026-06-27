// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: ['@nuxtjs/tailwindcss', '@nuxtjs/supabase', '@nuxt/icon'],

  supabase: {
    redirect: false,
  },

  runtimeConfig: {
    // Gemini API (server-only, never exposed to client)
    geminiApiKey: process.env.GEMINI_API_KEY,
    geminiUrl: process.env.GEMINI_URL,
    geminiModel: process.env.GEMINI_MODEL,
    geminiPromptConsultant: process.env.GEMINI_PROMPT_CONSULTANT,
    geminiPromptInterviewStart: process.env.GEMINI_PROMPT_INTERVIEW_START,
    geminiPromptInterviewEvaluate: process.env.GEMINI_PROMPT_INTERVIEW_EVALUATE,
    // Supabase service role key (server-only, bypasses RLS)
    supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    public: {
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL,
      supabaseKey: process.env.NUXT_PUBLIC_SUPABASE_KEY,
    },
  },

  app: {
    head: {
      title: 'FuturePath - Bimbingan Karir Berbasis AI',
      htmlAttrs: { lang: 'id' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Platform bimbingan konseling karir untuk siswa SMA & SMK. Temukan jalur karir terbaikmu dengan AI.',
        },
      ],
      link: [
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com',
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap',
        },
      ],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  tailwindcss: {
    cssPath: '~/assets/css/tailwind.css',
  },
})