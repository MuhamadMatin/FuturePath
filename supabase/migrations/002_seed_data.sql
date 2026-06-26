-- ============================================================
-- FuturePath — Seed Data
-- Run AFTER 001_initial_schema.sql
-- ============================================================

-- ============================================================
-- Skill Categories
-- ============================================================
INSERT INTO public.skill_categories (name) VALUES
  ('Hard Skill'),
  ('Soft Skill')
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- Skills: Hard Skills
-- ============================================================
INSERT INTO public.skills (category_id, name)
SELECT sc.id, s.name
FROM public.skill_categories sc
CROSS JOIN (VALUES
  ('JavaScript'),
  ('TypeScript'),
  ('Python'),
  ('Go'),
  ('Java'),
  ('PHP'),
  ('Laravel'),
  ('Vue.js'),
  ('Nuxt'),
  ('React'),
  ('Next.js'),
  ('Node.js'),
  ('Express.js'),
  ('HTML & CSS'),
  ('Tailwind CSS'),
  ('Flutter'),
  ('Kotlin'),
  ('Swift'),
  ('SQL & Database'),
  ('Git & Version Control'),
  ('Docker'),
  ('Linux'),
  ('Networking'),
  ('Figma / UI Design'),
  ('Data Analysis'),
  ('Machine Learning'),
  ('Microsoft Office'),
  ('Adobe Creative Suite')
) AS s(name)
WHERE sc.name = 'Hard Skill'
ON CONFLICT (category_id, name) DO NOTHING;

-- ============================================================
-- Skills: Soft Skills
-- ============================================================
INSERT INTO public.skills (category_id, name)
SELECT sc.id, s.name
FROM public.skill_categories sc
CROSS JOIN (VALUES
  ('Komunikasi'),
  ('Kepemimpinan'),
  ('Kerja Tim'),
  ('Problem Solving'),
  ('Berpikir Kritis'),
  ('Manajemen Waktu'),
  ('Kreativitas'),
  ('Adaptabilitas'),
  ('Presentasi'),
  ('Negosiasi'),
  ('Etika Kerja'),
  ('Kecerdasan Emosional'),
  ('Public Speaking'),
  ('Kolaborasi'),
  ('Detail Oriented')
) AS s(name)
WHERE sc.name = 'Soft Skill'
ON CONFLICT (category_id, name) DO NOTHING;

-- ============================================================
-- Institutions (contoh)
-- ============================================================
INSERT INTO public.institutions (name, type) VALUES
  ('SMK 17 Agustus 1945 Surabaya', 'SMK'),
  ('SMKN 1 Surabaya', 'SMK'),
  ('SMKN 2 Surabaya', 'SMK'),
  ('SMKN 1 Jakarta', 'SMK'),
  ('SMKN 4 Bandung', 'SMK'),
  ('SMAN 1 Surabaya', 'SMA'),
  ('SMAN 5 Surabaya', 'SMA'),
  ('SMAN 3 Bandung', 'SMA'),
  ('Institut Teknologi Sepuluh Nopember', 'Universitas'),
  ('Universitas Airlangga', 'Universitas'),
  ('Institut Teknologi Bandung', 'Universitas'),
  ('Universitas Indonesia', 'Universitas'),
  ('Universitas Gadjah Mada', 'Universitas'),
  ('Universitas Brawijaya', 'Universitas'),
  ('Politeknik Elektronika Negeri Surabaya', 'Universitas');
