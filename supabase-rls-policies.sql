-- =============================================================
-- FuturePath — Supabase RLS Policies & Database Trigger
-- Jalankan SQL ini di Supabase Dashboard > SQL Editor
-- =============================================================

-- 1. DATABASE TRIGGER: Auto-copy auth.users → public.users
-- Ini memastikan data user otomatis masuk ke tabel publik saat register
-- =============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, full_name, auth_provider, created_by)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    CASE
      WHEN NEW.raw_app_meta_data->>'provider' = 'email' THEN 'email'
      ELSE COALESCE(NEW.raw_app_meta_data->>'provider', 'email')
    END,
    NEW.id
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = COALESCE(EXCLUDED.full_name, public.users.full_name),
    auth_provider = EXCLUDED.auth_provider;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if any, then recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 2. RLS POLICIES
-- Mengaktifkan RLS dan membuat policy agar user hanya bisa
-- mengakses data miliknya sendiri
-- =============================================================

-- === USERS ===
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Allow service_role to insert (for the trigger)
DROP POLICY IF EXISTS "Service role can insert users" ON public.users;
CREATE POLICY "Service role can insert users" ON public.users
  FOR INSERT WITH CHECK (true);


-- === USER_SKILLS ===
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own skills" ON public.user_skills;
CREATE POLICY "Users can view own skills" ON public.user_skills
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own skills" ON public.user_skills;
CREATE POLICY "Users can insert own skills" ON public.user_skills
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own skills" ON public.user_skills;
CREATE POLICY "Users can delete own skills" ON public.user_skills
  FOR DELETE USING (auth.uid() = user_id);


-- === USER_EDUCATIONS ===
ALTER TABLE public.user_educations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own educations" ON public.user_educations;
CREATE POLICY "Users can view own educations" ON public.user_educations
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own educations" ON public.user_educations;
CREATE POLICY "Users can insert own educations" ON public.user_educations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own educations" ON public.user_educations;
CREATE POLICY "Users can delete own educations" ON public.user_educations
  FOR DELETE USING (auth.uid() = user_id);


-- === CAREER_CONSULTATIONS ===
ALTER TABLE public.career_consultations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own consultations" ON public.career_consultations;
CREATE POLICY "Users can view own consultations" ON public.career_consultations
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own consultations" ON public.career_consultations;
CREATE POLICY "Users can insert own consultations" ON public.career_consultations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own consultations" ON public.career_consultations;
CREATE POLICY "Users can update own consultations" ON public.career_consultations
  FOR UPDATE USING (auth.uid() = user_id);


-- === CONSULTATION_MESSAGES ===
ALTER TABLE public.consultation_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own consultation messages" ON public.consultation_messages;
CREATE POLICY "Users can view own consultation messages" ON public.consultation_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.career_consultations
      WHERE id = consultation_messages.consultation_id
      AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert own consultation messages" ON public.consultation_messages;
CREATE POLICY "Users can insert own consultation messages" ON public.consultation_messages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.career_consultations
      WHERE id = consultation_messages.consultation_id
      AND user_id = auth.uid()
    )
  );


-- === INTERVIEW_SIMULATIONS ===
ALTER TABLE public.interview_simulations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own interviews" ON public.interview_simulations;
CREATE POLICY "Users can view own interviews" ON public.interview_simulations
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own interviews" ON public.interview_simulations;
CREATE POLICY "Users can insert own interviews" ON public.interview_simulations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own interviews" ON public.interview_simulations;
CREATE POLICY "Users can update own interviews" ON public.interview_simulations
  FOR UPDATE USING (auth.uid() = user_id);


-- === INTERVIEW_MESSAGES ===
ALTER TABLE public.interview_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own interview messages" ON public.interview_messages;
CREATE POLICY "Users can view own interview messages" ON public.interview_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.interview_simulations
      WHERE id = interview_messages.interview_id
      AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert own interview messages" ON public.interview_messages;
CREATE POLICY "Users can insert own interview messages" ON public.interview_messages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.interview_simulations
      WHERE id = interview_messages.interview_id
      AND user_id = auth.uid()
    )
  );


-- === MASTER DATA (read-only for all authenticated users) ===
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can read skills" ON public.skills;
CREATE POLICY "Authenticated users can read skills" ON public.skills
  FOR SELECT USING (auth.role() = 'authenticated');

ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can read categories" ON public.skill_categories;
CREATE POLICY "Authenticated users can read categories" ON public.skill_categories
  FOR SELECT USING (auth.role() = 'authenticated');

ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can read institutions" ON public.institutions;
CREATE POLICY "Authenticated users can read institutions" ON public.institutions
  FOR SELECT USING (auth.role() = 'authenticated');
