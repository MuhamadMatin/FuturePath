-- ============================================================
-- MIGRASI 005: Tabel Roles (Single Role per User), Auto-Role Student,
--              Kontrol Kepala Guru, & Ekstensi Alur Verifikasi Guru BK
-- Jalankan SETELAH 004_result_interview.sql
-- ============================================================

-- ============================================================
-- TABEL BARU 13: roles (Master Peran Pengguna)
-- ============================================================
CREATE TABLE public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) NOT NULL UNIQUE, -- 'student', 'teacher', 'head_teacher'
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view roles"
  ON public.roles FOR SELECT
  USING (deleted_at IS NULL);

CREATE TRIGGER set_roles_updated_at
  BEFORE UPDATE ON public.roles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Seed data master role
INSERT INTO public.roles (code, name, description) VALUES
  ('student', 'Siswa', 'Peran default otomatis untuk seluruh siswa SMA/SMK yang mendaftar'),
  ('teacher', 'Guru BK', 'Konselor sekolah yang ditambahkan secara manual oleh Kepala Guru'),
  ('head_teacher', 'Kepala Guru', 'Koordinator BK yang memiliki wewenang menambah dan mengelola akun Guru BK')
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- RELASI SINGLE ROLE: Sambungkan public.users -> public.roles
-- (1 User hanya bisa memiliki tepat 1 Role melalui FK role_id)
-- ============================================================
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS role_id UUID REFERENCES public.roles(id);

-- Backfill seluruh user lama agar otomatis mendapat role 'student'
UPDATE public.users
SET role_id = (
  SELECT id FROM public.roles WHERE code = 'student' AND deleted_at IS NULL LIMIT 1
)
WHERE role_id IS NULL;

-- Kunci kolom role_id sebagai NOT NULL agar setiap user wajib punya tepat 1 role
ALTER TABLE public.users
ALTER COLUMN role_id SET NOT NULL;

CREATE INDEX idx_users_role_id ON public.users(role_id) WHERE deleted_at IS NULL;

-- ============================================================
-- HELPER FUNCTION: Ambil kode role milik user yang sedang login
-- (SECURITY DEFINER untuk mencegah rekursi pada RLS)
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_my_role_code()
RETURNS VARCHAR AS $$
  SELECT r.code
  FROM public.users u
  JOIN public.roles r ON r.id = u.role_id
  WHERE u.id = auth.uid()
    AND u.deleted_at IS NULL
    AND r.deleted_at IS NULL
  LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- ============================================================
-- UPDATE TRIGGER SIGNUP: Pendaftaran otomatis mendapat role 'student'
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_student_role_id UUID;
BEGIN
  SELECT id INTO v_student_role_id
  FROM public.roles
  WHERE code = 'student' AND deleted_at IS NULL
  LIMIT 1;

  IF v_student_role_id IS NULL THEN
    RAISE EXCEPTION 'Default role "student" tidak ditemukan di tabel public.roles';
  END IF;

  INSERT INTO public.users (id, full_name, username, auth_provider, role_id, created_by)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data ->> 'username', split_part(NEW.email, '@', 1) || '_' || substr(md5(random()::text), 1, 4)),
    COALESCE(NEW.raw_app_meta_data ->> 'provider', 'email'),
    v_student_role_id,
    NEW.id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ============================================================
-- PROTEKSI ANTI PRIVILEGE ESCALATION:
-- Role hanya boleh diubah oleh 'head_teacher' atau server service_role
-- ============================================================
CREATE OR REPLACE FUNCTION public.guard_user_role_update()
RETURNS TRIGGER AS $$
DECLARE
  v_jwt_role TEXT;
  v_caller_role VARCHAR;
  v_target_role_code VARCHAR;
BEGIN
  IF NEW.role_id IS DISTINCT FROM OLD.role_id THEN
    v_jwt_role := COALESCE(current_setting('request.jwt.claim.role', true), '');

    -- Izinkan jika dieksekusi oleh service_role (Server Nitro) atau SQL Editor admin (auth.uid() IS NULL)
    IF v_jwt_role <> 'service_role' AND auth.uid() IS NOT NULL THEN
      v_caller_role := public.get_my_role_code();

      IF v_caller_role IS DISTINCT FROM 'head_teacher' THEN
        RAISE EXCEPTION 'Akses ditolak: hanya akun Kepala Guru (head_teacher) yang dapat mengubah role pengguna.';
      END IF;

      -- Kepala Guru hanya boleh menetapkan role 'teacher' atau mengembalikan ke 'student'
      SELECT code INTO v_target_role_code FROM public.roles WHERE id = NEW.role_id;
      IF v_target_role_code NOT IN ('teacher', 'student') THEN
        RAISE EXCEPTION 'Kepala Guru hanya diperbolehkan menetapkan role teacher atau student.';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trg_guard_user_role_update
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.guard_user_role_update();

-- Perketat policy INSERT & tambah akses RLS untuk teacher & head_teacher pada public.users
DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;

CREATE POLICY "Users can insert own student profile"
  ON public.users FOR INSERT
  WITH CHECK (
    auth.uid() = id
    AND role_id = (SELECT id FROM public.roles WHERE code = 'student' LIMIT 1)
  );

CREATE POLICY "Teachers and Head Teachers can view all users"
  ON public.users FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('teacher', 'head_teacher')
  );

CREATE POLICY "Head Teacher can update user roles"
  ON public.users FOR UPDATE
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() = 'head_teacher'
  )
  WITH CHECK (
    public.get_my_role_code() = 'head_teacher'
  );

-- ============================================================
-- EKSTENSI TABEL EKSISTING UNTUK ALUR RUANG CURHAT & GURU BK
-- ============================================================

-- 1. Perluas career_consultations (mendukung karir, pendidikan, curhat, & antrean BK)
ALTER TABLE public.career_consultations
  ADD COLUMN IF NOT EXISTS session_type VARCHAR(30) NOT NULL DEFAULT 'karir', -- 'karir', 'pendidikan', 'curhat'
  ADD COLUMN IF NOT EXISTS assigned_bk_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS urgency VARCHAR(20) NOT NULL DEFAULT 'low',        -- 'low', 'medium', 'high'
  ADD COLUMN IF NOT EXISTS topic_category VARCHAR(50),                        -- 'karir', 'pendidikan', 'emosional', 'akademik'
  ADD COLUMN IF NOT EXISTS ai_summary JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS ai_suggested_action TEXT,
  ADD COLUMN IF NOT EXISTS is_ai_paused BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS escalated_at TIMESTAMPTZ;

-- Perbarui nilai status yang didukung: 'ai_draft' (atau 'active'), 'pending_bk', 'verified_bk', 'bk_takeover', 'completed'
CREATE INDEX idx_consultations_bk_queue
  ON public.career_consultations(status, urgency, escalated_at DESC)
  WHERE deleted_at IS NULL;

-- 2. Perluas consultation_messages (pembedaan pesan siswa, saran sementara AI, & pesan resmi Guru BK)
ALTER TABLE public.consultation_messages
  ADD COLUMN IF NOT EXISTS sender_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_temporary_advice BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS verification_status VARCHAR(20) NOT NULL DEFAULT 'unverified'; -- 'unverified', 'verified', 'corrected'

-- Catatan nilai kolom `role` pada consultation_messages:
-- 'user' (Siswa), 'assistant' (Saran Sementara AI), 'guru_bk' (Pesan Resmi Guru BK)

-- ============================================================
-- TABEL BARU 14: bk_decisions (Audit Trail Keputusan Resmi Guru BK)
-- ============================================================
CREATE TABLE public.bk_decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id UUID NOT NULL REFERENCES public.career_consultations(id) ON DELETE CASCADE,
  bk_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  decision_type VARCHAR(30) NOT NULL, -- 'verify_ai', 'correct_advice', 'takeover', 'close'
  priority_override VARCHAR(20),      -- 'low', 'medium', 'high'
  category_tag VARCHAR(50),
  official_note TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public.bk_decisions ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER set_bk_decisions_updated_at
  BEFORE UPDATE ON public.bk_decisions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE INDEX idx_bk_decisions_consultation_id
  ON public.bk_decisions(consultation_id) WHERE deleted_at IS NULL;

-- ============================================================
-- KEBIJAKAN RLS TAMBAHAN UNTUK AKSES GURU BK & KEPALA GURU
-- ============================================================

-- Guru BK & Kepala Guru dapat melihat profil skill, pendidikan, & hasil wawancara siswa binaan
CREATE POLICY "BK can view student skills"
  ON public.user_skills FOR SELECT
  USING (deleted_at IS NULL AND public.get_my_role_code() IN ('teacher', 'head_teacher'));

CREATE POLICY "BK can view student educations"
  ON public.user_educations FOR SELECT
  USING (deleted_at IS NULL AND public.get_my_role_code() IN ('teacher', 'head_teacher'));

CREATE POLICY "BK can view student interview results"
  ON public.result_interview FOR SELECT
  USING (deleted_at IS NULL AND public.get_my_role_code() IN ('teacher', 'head_teacher'));

-- Guru BK & Kepala Guru dapat meninjau & memperbarui sesi konsultasi/curhat
CREATE POLICY "BK can view all consultations"
  ON public.career_consultations FOR SELECT
  USING (deleted_at IS NULL AND public.get_my_role_code() IN ('teacher', 'head_teacher'));

CREATE POLICY "BK can update consultations"
  ON public.career_consultations FOR UPDATE
  USING (deleted_at IS NULL AND public.get_my_role_code() IN ('teacher', 'head_teacher'))
  WITH CHECK (public.get_my_role_code() IN ('teacher', 'head_teacher'));

-- Guru BK & Kepala Guru dapat melihat transkrip & mengirim pesan resmi ('guru_bk')
CREATE POLICY "BK can view all consultation messages"
  ON public.consultation_messages FOR SELECT
  USING (deleted_at IS NULL AND public.get_my_role_code() IN ('teacher', 'head_teacher'));

CREATE POLICY "BK can insert official messages"
  ON public.consultation_messages FOR INSERT
  WITH CHECK (
    public.get_my_role_code() IN ('teacher', 'head_teacher')
    AND role = 'guru_bk'
    AND sender_id = auth.uid()
  );

-- Akses tabel bk_decisions
CREATE POLICY "Students can view decisions on own consultations"
  ON public.bk_decisions FOR SELECT
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM public.career_consultations
      WHERE id = bk_decisions.consultation_id
      AND user_id = auth.uid()
      AND deleted_at IS NULL
    )
  );

CREATE POLICY "BK can view all decisions"
  ON public.bk_decisions FOR SELECT
  USING (deleted_at IS NULL AND public.get_my_role_code() IN ('teacher', 'head_teacher'));

CREATE POLICY "BK can insert own decisions"
  ON public.bk_decisions FOR INSERT
  WITH CHECK (
    public.get_my_role_code() IN ('teacher', 'head_teacher')
    AND bk_user_id = auth.uid()
  );
