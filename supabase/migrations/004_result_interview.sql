-- ============================================================
-- TABEL BARU 11: result_interview (Hasil Ringkasan Wawancara)
-- ============================================================
CREATE TABLE public.result_interview (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id UUID NOT NULL REFERENCES public.interview_simulations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  overall_score INTEGER NOT NULL CHECK (overall_score >= 1 AND overall_score <= 100),
  summary_feedback TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ
);

-- Mengaktifkan Row Level Security (RLS)
ALTER TABLE public.result_interview ENABLE ROW LEVEL SECURITY;

-- Kebijakan Akses Keamanan (RLS Policies)
CREATE POLICY "Users can view own interview results"
  ON public.result_interview FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY "Users can insert own interview results"
  ON public.result_interview FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Pemicu pembaruan waktu otomatis (Trigger updated_at)
CREATE TRIGGER set_result_interview_updated_at
  BEFORE UPDATE ON public.result_interview
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


-- ============================================================
-- TABEL BARU 12: detail_result_interview (Rincian Pertanyaan & Jawaban)
-- ============================================================
CREATE TABLE public.detail_result_interview (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  result_interview_id UUID NOT NULL REFERENCES public.result_interview(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  user_answer TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 1 AND score <= 100),
  specific_feedback TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_by UUID,
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_by UUID,
  deleted_at TIMESTAMPTZ
);

-- Mengaktifkan Row Level Security (RLS)
ALTER TABLE public.detail_result_interview ENABLE ROW LEVEL SECURITY;

-- Kebijakan Akses Keamanan (RLS Policies) dengan pengecekan relasi berjenjang ke tabel utama
CREATE POLICY "Users can view own detailed interview results"
  ON public.detail_result_interview FOR SELECT
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM public.result_interview
      WHERE id = detail_result_interview.result_interview_id
      AND user_id = auth.uid()
      AND deleted_at IS NULL
    )
  );

CREATE POLICY "Users can insert own detailed interview results"
  ON public.detail_result_interview FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.result_interview
      WHERE id = detail_result_interview.result_interview_id
      AND user_id = auth.uid()
    )
  );

-- Pemicu pembaruan waktu otomatis (Trigger updated_at)
CREATE TRIGGER set_detail_result_interview_updated_at
  BEFORE UPDATE ON public.detail_result_interview
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


-- ============================================================
-- INDEXES BARU: Optimalisasi Kecepatan Query Pencarian Riwayat
-- ============================================================
CREATE INDEX idx_result_interview_user_id ON public.result_interview(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_result_interview_interview_id ON public.result_interview(interview_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_detail_result_interview_parent ON public.detail_result_interview(result_interview_id) WHERE deleted_at IS NULL;
