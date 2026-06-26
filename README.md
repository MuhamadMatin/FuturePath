<p align="center">
  <a href="https://nuxt.com" target="_blank">
    <img src="https://raw.githubusercontent.com/nuxt/nuxt/main/.github/nuxt-logo.svg" width="200" alt="Nuxt Logo">
  </a>
</p>

<h1 align="center">FuturePath - Bimbingan Karir Berbasis AI</h1>

<p align="center">FuturePath membantu siswa SMA dan SMK menemukan arah karir lewat dua fitur utama kami: konsultasi karir dengan AI dan simulasi interview kerja. Aplikasi ini dibangun di atas Nuxt 3, memakai Supabase untuk autentikasi dan penyimpanan data, serta Google Gemini sebagai mesin AI di balik konsultasi dan evaluasi interview.</p>

---

## 🚀 Instalasi

### 1. Clone repository

```bash
git clone https://github.com/username/futurepath.git
cd futurepath
```

> Ganti URL di atas dengan URL repository Anda yang sebenarnya.

### 2. Install dependensi Node.js

```bash
npm install
```

### 3. Salin file environment

```bash
cp .env.example .env
```

### 4. Konfigurasi environment

Edit file `.env` dan sesuaikan dengan konfigurasi Supabase & Gemini API Anda

### 5. Jalankan development server

```bash
npm run dev
```

Akses `http://localhost:3000`

---

## 🔄 Alur Aplikasi

### Autentikasi

```
Akses Halaman → Cek Session Supabase Auth
    ├── Belum login → Redirect ke /login
    └── Sudah login → Lanjut ke Dashboard
```

### Alur Konsultasi Karir (AI Consultant)

```
Dashboard
    └── Buka Halaman Konsultasi
            └── Kirim pertanyaan/keluhan terkait karir
                    └── Request ke server (geminiPromptConsultant)
                            └── Gemini API memproses & mengembalikan saran
                                    └── Tampilkan hasil rekomendasi ke siswa
```

### Alur Simulasi Interview

```
Dashboard
    └── Pilih "Mulai Simulasi Interview"
            └── Request ke server (geminiPromptInterviewStart)
                    └── Gemini API membuat pertanyaan interview
                            └── Siswa menjawab pertanyaan
                                    └── Request ke server (geminiPromptInterviewEvaluate)
                                            └── Gemini API mengevaluasi jawaban
                                                    └── Tampilkan skor & feedback
```

### Alur Data & Penyimpanan

```
Aksi Pengguna (Konsultasi / Interview)
    └── Data disimpan ke Supabase (PostgreSQL)
            └── Row Level Security (RLS) membatasi akses sesuai user
                    └── Service Role Key (server-only) digunakan untuk operasi khusus admin
```

---

## 🛠️ Tech Stack

| Layer       | Teknologi                              |
| ----------- | --------------------------------------- |
| Framework   | Nuxt 3 (Vue.js)                         |
| Styling     | Tailwind CSS (`@nuxtjs/tailwindcss`)    |
| Auth & DB   | Supabase (`@nuxtjs/supabase`)           |
| AI Engine   | Google Gemini API                        |
| Font        | Inter (Google Fonts)                     |
| Bahasa UI   | Bahasa Indonesia (`lang: id`)             |

---

## 📁 Catatan Konfigurasi

- Module `@nuxtjs/supabase` dikonfigurasi dengan `redirect: false`, artinya proteksi route harus ditangani manual (misal lewat middleware), bukan otomatis redirect oleh module.
- `pageTransition` menggunakan efek `page` dengan mode `out-in` untuk transisi antar halaman yang lebih halus.
- Meta SEO (title, description) sudah diatur untuk mendukung visibilitas pencarian platform bimbingan karir ini.