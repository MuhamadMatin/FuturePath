// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  modules: ["@nuxtjs/tailwindcss", "@nuxtjs/supabase", "@nuxt/icon", "nuxt-zod"],

  nuxtZod: {
    zodVersion: "v4",
  },

  supabase: {
    redirect: false,
  },

  runtimeConfig: {
    // Gemini API (server-only, never exposed to client)
    geminiApiKey: process.env.GEMINI_API_KEY,
    geminiUrl: process.env.GEMINI_URL,
    geminiModel: process.env.GEMINI_MODEL,
    // Supabase Service Role Key (server-only, used exclusively for verified head_teacher/admin/super_admin actions)
    supabaseServiceRoleKey:
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY,
    // Supabase config
    public: {
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL,
      supabaseKey: process.env.NUXT_PUBLIC_SUPABASE_KEY,
    },
  },

  app: {
    head: {
      title: "FuturePath - Bimbingan Karir Berbasis AI untuk Siswa SMA & SMK",
      htmlAttrs: { lang: "id" },
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content:
            "FuturePath adalah platform bimbingan karir berbasis AI untuk siswa SMA dan SMK Indonesia. Temukan jurusan kuliah, latihan interview kerja, konsultasi karir, dan tes minat bakat gratis.",
        },
        // Robots & Crawlers
        {
          name: "robots",
          content:
            "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
        },
        { name: "googlebot", content: "index, follow" },
        // Open Graph Global
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "FuturePath" },
        { property: "og:locale", content: "id_ID" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        // Twitter Card Global
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:site", content: "@futurepath_id" },
        // Theme & App
        { name: "theme-color", content: "#0ea5e9" },
        { name: "apple-mobile-web-app-capable", content: "yes" },
        {
          name: "apple-mobile-web-app-status-bar-style",
          content: "black-translucent",
        },
        { name: "apple-mobile-web-app-title", content: "FuturePath" },
        { name: "application-name", content: "FuturePath" },
        // Author & Generator
        { name: "author", content: "FuturePath Indonesia" },
        { name: "generator", content: "Nuxt 4" },
        // Keywords (supplementary)
        {
          name: "keywords",
          content:
            "bimbingan karir, konsultasi karir AI, simulasi interview, tes minat bakat, jurusan kuliah, SMA, SMK, FuturePath, karir Indonesia, beasiswa, wawancara kerja",
        },
      ],
      link: [
        {
          rel: "preconnect",
          href: "https://fonts.googleapis.com",
        },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossorigin: "",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap",
        },
        { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
        {
          rel: "apple-touch-icon",
          sizes: "180x180",
          href: "/apple-touch-icon.png",
        },
      ],
    },
  },

  tailwindcss: {
    cssPath: "~/assets/css/tailwind.css",
  },
});