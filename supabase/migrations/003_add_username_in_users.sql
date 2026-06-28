-- ============================================================
-- MIGRASI PERBAIKAN: Penambahan Kolom Username & Pengondisian Trigger
-- ============================================================

-- 1. Tambahkan kolom username ke tabel public.users dengan constraint UNIQUE
ALTER TABLE public.users 
ADD COLUMN username VARCHAR(100) UNIQUE;

-- 2. Perbarui Fungsi Trigger handle_new_user untuk menyertakan data username
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, full_name, username, auth_provider, created_by)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', split_part(NEW.email, '@', 1)),
    -- Prioritaskan metadata username dari form pendaftaran, jika null buat fallback unik dari email
    COALESCE(NEW.raw_user_meta_data ->> 'username', split_part(NEW.email, '@', 1) || '_' || substr(md5(random()::text), 1, 4)),
    COALESCE(NEW.raw_app_meta_data ->> 'provider', 'email'),
    NEW.id
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;