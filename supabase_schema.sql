-- JALANKAN DI SUPABASE SQL EDITOR
CREATE TABLE IF NOT EXISTS public.site_settings (
  id text PRIMARY KEY DEFAULT 'default',
  brand_name text NOT NULL DEFAULT 'GEDE BALI TRANS',
  tagline text NOT NULL DEFAULT 'melangkah demi masa depan',
  logo_url text DEFAULT 'assets/logo.png',
  hero_bg_image text DEFAULT '',
  address text DEFAULT '',
  email text DEFAULT '',
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.service_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.services (
  id text PRIMARY KEY,
  title text NOT NULL,
  category text NOT NULL,
  price_daily bigint NOT NULL DEFAULT 0,
  price_weekly bigint NOT NULL DEFAULT 0,
  price_monthly bigint NOT NULL DEFAULT 0,
  unit_label text NOT NULL DEFAULT 'Hari',
  specs text DEFAULT '',
  popular boolean NOT NULL DEFAULT false,
  active boolean NOT NULL DEFAULT true,
  photos jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.delivery_zones (
  id text PRIMARY KEY,
  name text NOT NULL,
  fee bigint NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.wa_admins (
  id text PRIMARY KEY,
  name text NOT NULL,
  phone text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.gallery_items (
  id text PRIMARY KEY,
  type text NOT NULL CHECK (type IN ('Galery', 'Portofolio')),
  title text NOT NULL,
  img text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.testimonials (
  id text PRIMARY KEY,
  name text NOT NULL,
  origin text DEFAULT 'Pelanggan Bali',
  rating int NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  message text NOT NULL,
  photo text DEFAULT '',
  approved boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.orders (
  id text PRIMARY KEY,
  customer_name text NOT NULL,
  customer_phone text DEFAULT '',
  service_name text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  duration text NOT NULL,
  delivery_option text DEFAULT '',
  total_price text NOT NULL,
  reminded_h1 boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wa_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Public read service_categories" ON public.service_categories FOR SELECT USING (true);
CREATE POLICY "Public read services" ON public.services FOR SELECT USING (true);
CREATE POLICY "Public read delivery_zones" ON public.delivery_zones FOR SELECT USING (true);
CREATE POLICY "Public read wa_admins" ON public.wa_admins FOR SELECT USING (true);
CREATE POLICY "Public read gallery_items" ON public.gallery_items FOR SELECT USING (true);
CREATE POLICY "Public read approved testimonials" ON public.testimonials FOR SELECT USING (approved = true);
CREATE POLICY "Public insert pending testimonials" ON public.testimonials FOR INSERT WITH CHECK (approved = false);
CREATE POLICY "Public insert orders" ON public.orders FOR INSERT WITH CHECK (true);

CREATE POLICY "Auth manage site_settings" ON public.site_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth manage service_categories" ON public.service_categories FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth manage services" ON public.services FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth manage delivery_zones" ON public.delivery_zones FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth manage wa_admins" ON public.wa_admins FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth manage gallery_items" ON public.gallery_items FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth manage all testimonials" ON public.testimonials FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Auth manage orders" ON public.orders FOR ALL TO authenticated USING (true) WITH CHECK (true);
