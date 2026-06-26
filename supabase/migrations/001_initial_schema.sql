-- ============================================================
-- FuturePath — Database Schema
-- 10 Tables with Audit Columns, Triggers, and RLS
-- Run this in Supabase SQL Editor
-- ============================================================

-- ============================================================
-- HELPER: Auto-update updated_at trigger function
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- TABLE 1: users (1:1 with auth.users)
-- ============================================================
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(255),
  birth_date DATE,
  auth_provider VARCHAR(50) DEFAULT 'google',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id AND deleted_at IS NULL);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE TRIGGER set_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, full_name, auth_provider, created_by)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_app_meta_data ->> 'provider', 'email'),
    NEW.id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- TABLE 2: skill_categories
-- ============================================================
CREATE TABLE public.skill_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view skill categories"
  ON public.skill_categories FOR SELECT
  USING (deleted_at IS NULL);

CREATE TRIGGER set_skill_categories_updated_at
  BEFORE UPDATE ON public.skill_categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- TABLE 3: skills
-- ============================================================
CREATE TABLE public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.skill_categories(id),
  name VARCHAR(150) NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ,
  UNIQUE(category_id, name)
);

ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view skills"
  ON public.skills FOR SELECT
  USING (deleted_at IS NULL);

CREATE TRIGGER set_skills_updated_at
  BEFORE UPDATE ON public.skills
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- TABLE 4: institutions
-- ============================================================
CREATE TABLE public.institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL, -- 'SMK', 'SMA', 'Universitas'
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view institutions"
  ON public.institutions FOR SELECT
  USING (deleted_at IS NULL);

CREATE TRIGGER set_institutions_updated_at
  BEFORE UPDATE ON public.institutions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- TABLE 5: user_skills (Pivot)
-- ============================================================
CREATE TABLE public.user_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES public.skills(id),
  proficiency_level VARCHAR(50), -- 'Pemula', 'Menengah', 'Mahir'
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ,
  UNIQUE(user_id, skill_id)
);

ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own skills"
  ON public.user_skills FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can insert own skills"
  ON public.user_skills FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own skills"
  ON public.user_skills FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own skills"
  ON public.user_skills FOR DELETE
  USING (auth.uid() = user_id);

CREATE TRIGGER set_user_skills_updated_at
  BEFORE UPDATE ON public.user_skills
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- TABLE 6: user_educations (Pivot)
-- ============================================================
CREATE TABLE public.user_educations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES public.institutions(id),
  major VARCHAR(255) NOT NULL,
  start_year INTEGER NOT NULL,
  end_year INTEGER,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public.user_educations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own educations"
  ON public.user_educations FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can insert own educations"
  ON public.user_educations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own educations"
  ON public.user_educations FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own educations"
  ON public.user_educations FOR DELETE
  USING (auth.uid() = user_id);

CREATE TRIGGER set_user_educations_updated_at
  BEFORE UPDATE ON public.user_educations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- TABLE 7: career_consultations
-- ============================================================
CREATE TABLE public.career_consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL DEFAULT 'Konsultasi Baru',
  status VARCHAR(50) NOT NULL DEFAULT 'active', -- 'active', 'completed'
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public.career_consultations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own consultations"
  ON public.career_consultations FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can insert own consultations"
  ON public.career_consultations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own consultations"
  ON public.career_consultations FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER set_career_consultations_updated_at
  BEFORE UPDATE ON public.career_consultations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- TABLE 8: consultation_messages
-- ============================================================
CREATE TABLE public.consultation_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id UUID NOT NULL REFERENCES public.career_consultations(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL, -- 'user', 'assistant'
  content TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public.consultation_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own consultation messages"
  ON public.consultation_messages FOR SELECT
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM public.career_consultations
      WHERE id = consultation_messages.consultation_id
      AND user_id = auth.uid()
      AND deleted_at IS NULL
    )
  );

CREATE POLICY "Users can insert own consultation messages"
  ON public.consultation_messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.career_consultations
      WHERE id = consultation_messages.consultation_id
      AND user_id = auth.uid()
    )
  );

CREATE TRIGGER set_consultation_messages_updated_at
  BEFORE UPDATE ON public.consultation_messages
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- TABLE 9: interview_simulations
-- ============================================================
CREATE TABLE public.interview_simulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  target_role VARCHAR(255) NOT NULL,
  difficulty VARCHAR(50) DEFAULT 'medium',
  final_score INTEGER,
  ai_feedback JSONB,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public.interview_simulations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own simulations"
  ON public.interview_simulations FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can insert own simulations"
  ON public.interview_simulations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own simulations"
  ON public.interview_simulations FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER set_interview_simulations_updated_at
  BEFORE UPDATE ON public.interview_simulations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- TABLE 10: interview_messages
-- ============================================================
CREATE TABLE public.interview_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id UUID NOT NULL REFERENCES public.interview_simulations(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL, -- 'user', 'assistant', 'system'
  content TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public.interview_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own interview messages"
  ON public.interview_messages FOR SELECT
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM public.interview_simulations
      WHERE id = interview_messages.interview_id
      AND user_id = auth.uid()
      AND deleted_at IS NULL
    )
  );

CREATE POLICY "Users can insert own interview messages"
  ON public.interview_messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.interview_simulations
      WHERE id = interview_messages.interview_id
      AND user_id = auth.uid()
    )
  );

CREATE TRIGGER set_interview_messages_updated_at
  BEFORE UPDATE ON public.interview_messages
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- INDEXES for performance
-- ============================================================
CREATE INDEX idx_user_skills_user_id ON public.user_skills(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_user_educations_user_id ON public.user_educations(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_career_consultations_user_id ON public.career_consultations(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_consultation_messages_consultation_id ON public.consultation_messages(consultation_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_interview_simulations_user_id ON public.interview_simulations(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_interview_messages_interview_id ON public.interview_messages(interview_id) WHERE deleted_at IS NULL;
