-- =========================================================================
-- SQL SETUP SUPABASE UNTUK GEDE BALI TRANS
-- Salin seluruh kode ini dan jalankan di Supabase -> SQL Editor -> New Query
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.app_settings (
  id INT PRIMARY KEY DEFAULT 1,
  admin1_label TEXT DEFAULT 'Admin 1 (Gede Bali Trans)',
  admin1_wa TEXT DEFAULT '6287830373084',
  admin1_active BOOLEAN DEFAULT TRUE,
  admin2_label TEXT DEFAULT 'Admin 2 (Reservasi & CS)',
  admin2_wa TEXT DEFAULT '6281999846279',
  admin2_active BOOLEAN DEFAULT TRUE,
  delivery_fee NUMERIC DEFAULT 50000,
  weekly_multiplier INT DEFAULT 6,
  monthly_multiplier INT DEFAULT 22,
  category_status JSONB DEFAULT '{"Tour Travel": true, "Rental Mobil": true, "Rental Motor": true, "Antar Jemput Kantor / Anak Sekolah": true}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.app_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC NOT NULL DEFAULT 0,
  delivery_fee NUMERIC DEFAULT 50000,
  description TEXT,
  photos JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_no TEXT NOT NULL,
  book_code TEXT,
  customer_name TEXT NOT NULL,
  customer_wa TEXT NOT NULL,
  customer_email TEXT,
  service_name TEXT NOT NULL,
  service_category TEXT NOT NULL,
  duration_type TEXT DEFAULT 'Harian',
  start_date TEXT,
  end_date TEXT,
  monthly_detail TEXT,
  delivery_option TEXT DEFAULT 'Ambil Sendiri',
  delivery_address TEXT,
  total_price NUMERIC NOT NULL DEFAULT 0,
  order_date TEXT NOT NULL,
  status TEXT DEFAULT 'Baru',
  reminder_sent_h1 BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  service_category TEXT NOT NULL,
  rating INT DEFAULT 5,
  comment TEXT NOT NULL,
  photo_url TEXT,
  is_approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT DEFAULT 'Dokumentasi Trip',
  photo_url TEXT NOT NULL,
  caption TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  detected_lang TEXT,
  answer TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public full access settings" ON public.app_settings;
DROP POLICY IF EXISTS "Public full access services" ON public.services;
DROP POLICY IF EXISTS "Public full access orders" ON public.orders;
DROP POLICY IF EXISTS "Public full access testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Public full access gallery_items" ON public.gallery_items;
DROP POLICY IF EXISTS "Public full access ai_logs" ON public.ai_logs;

CREATE POLICY "Public full access settings" ON public.app_settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access services" ON public.services FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access orders" ON public.orders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access testimonials" ON public.testimonials FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access gallery_items" ON public.gallery_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access ai_logs" ON public.ai_logs FOR ALL USING (true) WITH CHECK (true);

INSERT INTO storage.buckets (id, name, public)
VALUES ('gedebalitrans-media', 'gedebalitrans-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public Access Media" ON storage.objects;
CREATE POLICY "Public Access Media" ON storage.objects FOR ALL USING (bucket_id = 'gedebalitrans-media') WITH CHECK (bucket_id = 'gedebalitrans-media');
