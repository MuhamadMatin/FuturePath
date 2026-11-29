-- ============================================================
-- MIGRASI 006: Penambahan Role `admin` (Admin Sekolah) &
--              `super_admin` (Developer Full Access)
-- Jalankan SETELAH 005_roles_and_bk_workflow.sql
-- ============================================================

-- ============================================================
-- 1. SEED 2 ROLE TAMBAHAN KE TABEL public.roles
-- ============================================================
INSERT INTO public.roles (code, name, description) VALUES
  (
    'admin',
    'Admin Sekolah',
    'Akun administratif yang dipegang pihak sekolah dengan seluruh akses fitur teacher dan head_teacher'
  ),
  (
    'super_admin',
    'Super Admin',
    'Akun developer dengan akses penuh ke seluruh role, halaman, dan fitur sistem'
  )
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 2. PERBARUI TRIGGER ANTI PRIVILEGE ESCALATION (5-ROLE HIERARCHY)
-- ============================================================
-- Aturan perubahan kolom public.users.role_id:
--   - service_role / SQL Editor (auth.uid() IS NULL) : Bebas (admin DB / Nitro Server)
--   - super_admin : Boleh mengubah role apapun ke role apapun
--   - admin       : Boleh mengelola role dalam cakupan sekolah (student <-> teacher <-> head_teacher),
--                   TIDAK boleh mengubah akun admin/super_admin atau mempromosikan ke admin/super_admin
--   - head_teacher: Boleh mengelola role guru BK (student <-> teacher),
--                   TIDAK boleh mengubah akun head_teacher/admin/super_admin
--   - student / teacher : DILARANG mengubah role siapapun
CREATE OR REPLACE FUNCTION public.guard_user_role_update()
RETURNS TRIGGER AS $$
DECLARE
  v_jwt_role TEXT;
  v_caller_role VARCHAR;
  v_old_role_code VARCHAR;
  v_target_role_code VARCHAR;
BEGIN
  IF NEW.role_id IS DISTINCT FROM OLD.role_id THEN
    v_jwt_role := COALESCE(current_setting('request.jwt.claim.role', true), '');

    -- Izinkan jika dieksekusi oleh service_role (Server Nitro) atau SQL Editor admin (auth.uid() IS NULL)
    IF v_jwt_role <> 'service_role' AND auth.uid() IS NOT NULL THEN
      v_caller_role := public.get_my_role_code();

      SELECT code INTO v_old_role_code FROM public.roles WHERE id = OLD.role_id;
      SELECT code INTO v_target_role_code FROM public.roles WHERE id = NEW.role_id;

      IF v_target_role_code IS NULL THEN
        RAISE EXCEPTION 'Role tujuan tidak valid.';
      END IF;

      -- Super Admin bebas mengubah seluruh role
      IF v_caller_role = 'super_admin' THEN
        RETURN NEW;
      END IF;

      -- Admin Sekolah: boleh kelola student, teacher, head_teacher (tidak boleh menyentuh admin / super_admin)
      IF v_caller_role = 'admin' THEN
        IF v_old_role_code NOT IN ('student', 'teacher', 'head_teacher')
           OR v_target_role_code NOT IN ('student', 'teacher', 'head_teacher') THEN
          RAISE EXCEPTION 'Admin sekolah hanya diperbolehkan mengelola role student, teacher, atau head_teacher.';
        END IF;
        RETURN NEW;
      END IF;

      -- Kepala Guru: boleh kelola student <-> teacher
      IF v_caller_role = 'head_teacher' THEN
        IF v_old_role_code NOT IN ('student', 'teacher')
           OR v_target_role_code NOT IN ('student', 'teacher') THEN
          RAISE EXCEPTION 'Kepala Guru hanya diperbolehkan mengelola role teacher atau student.';
        END IF;
        RETURN NEW;
      END IF;

      RAISE EXCEPTION 'Akses ditolak: peran Anda (%) tidak berwenang mengubah role pengguna.', COALESCE(v_caller_role, 'unknown');
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ============================================================
-- 3. PERLUAS KEBIJAKAN RLS UNTUK MENCAKUP `admin` & `super_admin`
-- ============================================================

-- A. public.users
DROP POLICY IF EXISTS "Teachers and Head Teachers can view all users" ON public.users;
CREATE POLICY "BK Staff, Admin, and Super Admin can view all users"
  ON public.users FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
  );

DROP POLICY IF EXISTS "Head Teacher can update user roles" ON public.users;
CREATE POLICY "Head Teacher, Admin, and Super Admin can update user roles"
  ON public.users FOR UPDATE
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('head_teacher', 'admin', 'super_admin')
  )
  WITH CHECK (
    public.get_my_role_code() IN ('head_teacher', 'admin', 'super_admin')
  );

-- B. Profil siswa (user_skills, user_educations)
DROP POLICY IF EXISTS "BK can view student skills" ON public.user_skills;
CREATE POLICY "BK and Admins can view student skills"
  ON public.user_skills FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
  );

DROP POLICY IF EXISTS "BK can view student educations" ON public.user_educations;
CREATE POLICY "BK and Admins can view student educations"
  ON public.user_educations FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
  );

-- C. Simulasi & hasil wawancara siswa
DROP POLICY IF EXISTS "BK can view student interview results" ON public.result_interview;
CREATE POLICY "BK and Admins can view student interview results"
  ON public.result_interview FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
  );

DROP POLICY IF EXISTS "BK and Admins can view student interview simulations" ON public.interview_simulations;
CREATE POLICY "BK and Admins can view student interview simulations"
  ON public.interview_simulations FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
  );

DROP POLICY IF EXISTS "BK and Admins can view student interview messages" ON public.interview_messages;
CREATE POLICY "BK and Admins can view student interview messages"
  ON public.interview_messages FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
  );

DROP POLICY IF EXISTS "BK and Admins can view student detailed interview results" ON public.detail_result_interview;
CREATE POLICY "BK and Admins can view student detailed interview results"
  ON public.detail_result_interview FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
  );

-- D. Konsultasi, ruang curhat, pesan resmi, & keputusan BK
DROP POLICY IF EXISTS "BK can view all consultations" ON public.career_consultations;
CREATE POLICY "BK and Admins can view all consultations"
  ON public.career_consultations FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
  );

DROP POLICY IF EXISTS "BK can update consultations" ON public.career_consultations;
CREATE POLICY "BK and Admins can update consultations"
  ON public.career_consultations FOR UPDATE
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
  )
  WITH CHECK (
    public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
  );

DROP POLICY IF EXISTS "BK can view all consultation messages" ON public.consultation_messages;
CREATE POLICY "BK and Admins can view all consultation messages"
  ON public.consultation_messages FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
  );

DROP POLICY IF EXISTS "BK can insert official messages" ON public.consultation_messages;
CREATE POLICY "BK and Admins can insert official messages"
  ON public.consultation_messages FOR INSERT
  WITH CHECK (
    public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
    AND role = 'guru_bk'
    AND sender_id = auth.uid()
  );

DROP POLICY IF EXISTS "BK can view all decisions" ON public.bk_decisions;
CREATE POLICY "BK and Admins can view all decisions"
  ON public.bk_decisions FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
  );

DROP POLICY IF EXISTS "BK can insert own decisions" ON public.bk_decisions;
CREATE POLICY "BK and Admins can insert own decisions"
  ON public.bk_decisions FOR INSERT
  WITH CHECK (
    public.get_my_role_code() IN ('teacher', 'head_teacher', 'admin', 'super_admin')
    AND bk_user_id = auth.uid()
  );
