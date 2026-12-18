-- PlayBeat Digital — Global Gaming, Tools & AI Marketplace Expansion Schema
-- Applies strict Row Level Security (RLS) so public users only read published catalog metadata
-- and never access orders, secrets, drafts, or protected fulfillment keys.

-- 1. Global Markets (ISO 3166-1 -> ISO 4217)
CREATE TABLE IF NOT EXISTS public.global_markets (
  code CHAR(2) PRIMARY KEY,
  name TEXT NOT NULL,
  currency_code CHAR(3) NOT NULL,
  currency_symbol TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'en-US',
  region TEXT NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 100,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Cached Foreign Exchange Rates (display-only estimates relative to USD)
CREATE TABLE IF NOT EXISTS public.fx_rate_cache (
  currency_code CHAR(3) PRIMARY KEY,
  rate_per_usd NUMERIC(18, 6) NOT NULL CHECK (rate_per_usd > 0),
  source TEXT NOT NULL CHECK (source IN ('live-cached', 'reference-snapshot')),
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Gaming Platforms
CREATE TABLE IF NOT EXISTS public.gaming_platforms (
  slug TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0
);

-- 4. Gaming Catalog Products (Games, Top-Ups, Gift Cards, Subscriptions, DLC, Accessories)
CREATE TABLE IF NOT EXISTS public.gaming_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  publisher TEXT NOT NULL,
  section TEXT NOT NULL CHECK (section IN ('game', 'topup', 'gift_card', 'subscription', 'dlc', 'accessory')),
  platforms TEXT[] NOT NULL DEFAULT '{}',
  category_routes TEXT[] NOT NULL DEFAULT '{}',
  short_description TEXT NOT NULL,
  artwork_image TEXT NOT NULL,
  region_lock_status TEXT NOT NULL DEFAULT 'global_check_store'
    CHECK (region_lock_status IN ('global_check_store', 'region_specific', 'platform_store_only')),
  region_notice TEXT NOT NULL DEFAULT '',
  activation_requirements TEXT NOT NULL DEFAULT '',
  delivery_method TEXT NOT NULL DEFAULT '',
  official_store_url TEXT NOT NULL,
  affiliate_url TEXT,
  is_sponsored BOOLEAN NOT NULL DEFAULT false,
  reference_usd_price NUMERIC(12, 2),
  price_source_label TEXT NOT NULL DEFAULT 'Check official store pricing',
  availability_status TEXT NOT NULL DEFAULT 'listed_official_link'
    CHECK (availability_status IN ('listed_official_link', 'upcoming_announced', 'affiliate_pending')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  last_verified_date DATE NOT NULL DEFAULT CURRENT_DATE,
  tags TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Verified Regional Offers per Gaming Product & ISO Country
CREATE TABLE IF NOT EXISTS public.gaming_regional_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.gaming_products(id) ON DELETE CASCADE,
  country_code CHAR(2) NOT NULL REFERENCES public.global_markets(code) ON DELETE CASCADE,
  local_price NUMERIC(12, 2),
  currency_code CHAR(3) NOT NULL,
  is_verified_price BOOLEAN NOT NULL DEFAULT false,
  is_available BOOLEAN NOT NULL DEFAULT true,
  partner_url TEXT,
  notes TEXT,
  verified_at TIMESTAMPTZ,
  UNIQUE (product_id, country_code)
);

-- 6. Editorial / Feed Trending Lists (Explicitly separates metric_type & source_label)
CREATE TABLE IF NOT EXISTS public.gaming_trending_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.gaming_products(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  region_scope TEXT NOT NULL DEFAULT 'Global',
  metric_type TEXT NOT NULL CHECK (
    metric_type IN ('editorial_curated', 'trending', 'most_played', 'most_downloaded', 'best_selling', 'highest_revenue')
  ),
  source_label TEXT NOT NULL,
  rank_position INTEGER NOT NULL CHECK (rank_position > 0),
  last_updated DATE NOT NULL DEFAULT CURRENT_DATE,
  is_published BOOLEAN NOT NULL DEFAULT true
);

-- 7. Global Orders (Strictly Admin-Only Read/Write until verified payment webhook is live)
CREATE TABLE IF NOT EXISTS public.global_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_ref TEXT UNIQUE NOT NULL,
  buyer_email TEXT NOT NULL,
  country_code CHAR(2) NOT NULL,
  currency_code CHAR(3) NOT NULL,
  amount_total NUMERIC(12, 2) NOT NULL CHECK (amount_total >= 0),
  payment_provider TEXT NOT NULL DEFAULT 'pending',
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Support / Feedback Requests (Anon Insert Allowed, Admin-Only Read)
CREATE TABLE IF NOT EXISTS public.support_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  country_code CHAR(2),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Homepage Promotional Banners (Public Read Published, Admin Write)
CREATE TABLE IF NOT EXISTS public.homepage_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  eyebrow TEXT NOT NULL DEFAULT '',
  headline TEXT NOT NULL,
  subcopy TEXT NOT NULL DEFAULT '',
  cta_label TEXT NOT NULL,
  cta_href TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security across all new tables
ALTER TABLE public.global_markets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fx_rate_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gaming_platforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gaming_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gaming_regional_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gaming_trending_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.global_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_banners ENABLE ROW LEVEL SECURITY;

-- Public Read Policies (Strictly Published Non-Sensitive Catalog Data)
CREATE POLICY "Public read enabled global markets"
  ON public.global_markets FOR SELECT USING (is_enabled = true);

CREATE POLICY "Public read cached fx rates"
  ON public.fx_rate_cache FOR SELECT USING (true);

CREATE POLICY "Public read gaming platforms"
  ON public.gaming_platforms FOR SELECT USING (true);

CREATE POLICY "Public read published gaming products"
  ON public.gaming_products FOR SELECT USING (status = 'published');

CREATE POLICY "Public read available gaming offers"
  ON public.gaming_regional_offers FOR SELECT USING (is_available = true);

CREATE POLICY "Public read published trending lists"
  ON public.gaming_trending_lists FOR SELECT USING (is_published = true);

CREATE POLICY "Public read published homepage banners"
  ON public.homepage_banners FOR SELECT USING (is_published = true);

-- Anonymous Insert for Support Requests Only
CREATE POLICY "Public submit support requests"
  ON public.support_requests FOR INSERT WITH CHECK (true);

-- Admin Full Access Policies (uses existing public.is_admin() helper when present)
CREATE POLICY "Admin manage global markets"
  ON public.global_markets FOR ALL
  USING (EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')));

CREATE POLICY "Admin manage fx cache"
  ON public.fx_rate_cache FOR ALL
  USING (EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')));

CREATE POLICY "Admin manage gaming platforms"
  ON public.gaming_platforms FOR ALL
  USING (EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')));

CREATE POLICY "Admin manage gaming products"
  ON public.gaming_products FOR ALL
  USING (EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')));

CREATE POLICY "Admin manage gaming offers"
  ON public.gaming_regional_offers FOR ALL
  USING (EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')));

CREATE POLICY "Admin manage trending lists"
  ON public.gaming_trending_lists FOR ALL
  USING (EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')));

CREATE POLICY "Admin only global orders"
  ON public.global_orders FOR ALL
  USING (EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')));

CREATE POLICY "Admin read update support requests"
  ON public.support_requests FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')));

CREATE POLICY "Admin manage homepage banners"
  ON public.homepage_banners FOR ALL
  USING (EXISTS (SELECT 1 FROM public.admin_profiles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')));
