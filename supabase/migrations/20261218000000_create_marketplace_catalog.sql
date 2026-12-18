-- ==============================================================================
-- PlayBeat Digital - Multi-Country AI, OTT & Digital Products Marketplace Schema
-- Target: Supabase (PostgreSQL 15+)
-- Preserves all existing tables from 20261102000000_create_admin_and_settings.sql
-- ==============================================================================

-- 1. Markets / Countries Table
CREATE TABLE IF NOT EXISTS public.markets (
  code text PRIMARY KEY CHECK (code IN ('BD', 'PK', 'AE', 'QA', 'SA')),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  native_name text,
  currency_code text NOT NULL,
  currency_symbol text NOT NULL,
  flag_emoji text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Marketplace Catalog Items (AI Tools, OTT Providers, Digital Products)
CREATE TABLE IF NOT EXISTS public.marketplace_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  item_type text NOT NULL CHECK (item_type IN ('ai_tool', 'ott_provider', 'digital_product')),
  name text NOT NULL,
  short_description text NOT NULL,
  full_description text,
  primary_category text NOT NULL,
  categories text[] NOT NULL DEFAULT ARRAY[]::text[],
  filter_tags text[] NOT NULL DEFAULT ARRAY[]::text[],
  logo_url text,
  accent_color text NOT NULL DEFAULT '#4F46E5',
  official_url text,
  supported_devices text[] NOT NULL DEFAULT ARRAY[]::text[],
  plan_summary text,
  has_free_tier boolean,
  is_editorial_pick boolean NOT NULL DEFAULT false,
  is_sponsored boolean NOT NULL DEFAULT false,
  sponsored_label text,
  sponsored_rank integer,
  reseller_enabled boolean NOT NULL DEFAULT false,
  reseller_authorization_note text,
  verification_status text NOT NULL CHECK (verification_status IN ('verified', 'editorial', 'pending_verification')) DEFAULT 'editorial',
  last_verified_date date,
  status text NOT NULL CHECK (status IN ('published', 'draft', 'archived')) DEFAULT 'published',
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

-- 3. Country-Specific Offers, Pricing, Availability & Affiliate URLs
CREATE TABLE IF NOT EXISTS public.marketplace_country_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES public.marketplace_items(id) ON DELETE CASCADE,
  country_code text NOT NULL REFERENCES public.markets(code) ON DELETE CASCADE,
  is_available boolean NOT NULL DEFAULT false,
  availability_note text,
  currency_code text NOT NULL,
  price_amount numeric(12, 2),
  original_price_amount numeric(12, 2),
  billing_period text,
  price_verified boolean NOT NULL DEFAULT false,
  plans_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  affiliate_url text,
  affiliate_network text,
  affiliate_id_ref text,
  official_override_url text,
  genuine_discount_note text,
  last_price_verified_at date,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id),
  UNIQUE (item_id, country_code)
);

-- 4. Protected Digital Product Download Assets (NEVER publicly readable!)
CREATE TABLE IF NOT EXISTS public.digital_product_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES public.marketplace_items(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  file_format text NOT NULL,
  file_size_label text,
  checksum_sha256 text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

-- 5. Affiliate & Outbound Click Tracking (Zero PII, Zero Uploaded User Files)
CREATE TABLE IF NOT EXISTS public.affiliate_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_slug text NOT NULL,
  item_type text NOT NULL CHECK (item_type IN ('ai_tool', 'ott_provider', 'digital_product')),
  country_code text NOT NULL,
  link_kind text NOT NULL CHECK (link_kind IN ('affiliate', 'official', 'sponsored')),
  target_host text NOT NULL,
  referrer_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Affiliate Conversions / Commissions Report (Admin & Webhook Only)
CREATE TABLE IF NOT EXISTS public.affiliate_conversions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_slug text NOT NULL,
  country_code text NOT NULL,
  affiliate_network text NOT NULL,
  external_order_ref text,
  currency_code text NOT NULL,
  commission_amount numeric(12, 2) NOT NULL DEFAULT 0,
  status text NOT NULL CHECK (status IN ('pending', 'confirmed', 'reversed')) DEFAULT 'pending',
  recorded_at timestamptz NOT NULL DEFAULT now(),
  recorded_by uuid REFERENCES auth.users(id)
);

-- 7. Payment Gateway Configuration (Non-secret metadata only; secrets stay in server env)
CREATE TABLE IF NOT EXISTS public.payment_gateways (
  id text PRIMARY KEY,
  country_code text NOT NULL REFERENCES public.markets(code) ON DELETE CASCADE,
  provider_name text NOT NULL,
  currency_code text NOT NULL,
  is_enabled boolean NOT NULL DEFAULT false,
  compliance_status text NOT NULL CHECK (compliance_status IN ('configuration_required', 'testing', 'verified_live')) DEFAULT 'configuration_required',
  merchant_eligibility_note text,
  env_secret_names text[] NOT NULL DEFAULT ARRAY[]::text[],
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

-- 8. Digital Orders (Verified Payment Required Before Asset Delivery)
CREATE TABLE IF NOT EXISTS public.digital_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES public.marketplace_items(id),
  country_code text NOT NULL REFERENCES public.markets(code),
  gateway_id text REFERENCES public.payment_gateways(id),
  currency_code text NOT NULL,
  amount_paid numeric(12, 2),
  payment_status text NOT NULL CHECK (payment_status IN ('pending', 'verified_paid', 'failed', 'refunded')) DEFAULT 'pending',
  gateway_reference text,
  buyer_email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  verified_at timestamptz
);

-- Indexes for fast country & category filtering
CREATE INDEX IF NOT EXISTS idx_marketplace_items_type_status ON public.marketplace_items(item_type, status, display_order);
CREATE INDEX IF NOT EXISTS idx_country_offers_country_avail ON public.marketplace_country_offers(country_code, is_available);
CREATE INDEX IF NOT EXISTS idx_affiliate_clicks_item_date ON public.affiliate_clicks(item_slug, country_code, created_at DESC);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.markets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_country_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digital_product_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_conversions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_gateways ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digital_orders ENABLE ROW LEVEL SECURITY;

-- markets: public read, admin write
CREATE POLICY "markets_public_read" ON public.markets
  FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "markets_admin_all" ON public.markets
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- marketplace_items: public can read published items only
CREATE POLICY "marketplace_items_public_read" ON public.marketplace_items
  FOR SELECT TO anon, authenticated USING (status = 'published');
CREATE POLICY "marketplace_items_admin_all" ON public.marketplace_items
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- marketplace_country_offers: public can read available offers for published items
CREATE POLICY "country_offers_public_read" ON public.marketplace_country_offers
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.marketplace_items i
      WHERE i.id = marketplace_country_offers.item_id
        AND i.status = 'published'
    )
  );
CREATE POLICY "country_offers_admin_all" ON public.marketplace_country_offers
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- digital_product_assets: STRICT ADMIN ONLY (never expose paid download paths publicly!)
CREATE POLICY "digital_assets_admin_only" ON public.digital_product_assets
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- affiliate_clicks: anonymous insert allowed (no PII stored), admin read only
CREATE POLICY "affiliate_clicks_public_insert" ON public.affiliate_clicks
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    link_kind IN ('affiliate', 'official', 'sponsored')
    AND length(item_slug) <= 120
    AND length(target_host) <= 200
  );
CREATE POLICY "affiliate_clicks_admin_read" ON public.affiliate_clicks
  FOR SELECT TO authenticated USING (public.is_admin());

-- affiliate_conversions: strict admin only
CREATE POLICY "affiliate_conversions_admin_all" ON public.affiliate_conversions
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- payment_gateways: public can read gateway status flags (no secrets stored here), admin write
CREATE POLICY "payment_gateways_public_read" ON public.payment_gateways
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "payment_gateways_admin_all" ON public.payment_gateways
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- digital_orders: strict admin only (server uses service role after webhook verification)
CREATE POLICY "digital_orders_admin_all" ON public.digital_orders
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ==============================================================================
-- SEED INITIAL MARKETS (5 Target Countries)
-- ==============================================================================

INSERT INTO public.markets (code, slug, name, native_name, currency_code, currency_symbol, flag_emoji, display_order)
VALUES
  ('BD', 'bangladesh', 'Bangladesh', 'বাংলাদেশ', 'BDT', '৳', '🇧🇩', 1),
  ('PK', 'pakistan', 'Pakistan', 'پاکستان', 'PKR', 'Rs', '🇵🇰', 2),
  ('AE', 'uae', 'United Arab Emirates', 'الإمارات', 'AED', 'AED', '🇦🇪', 3),
  ('QA', 'qatar', 'Qatar', 'قطر', 'QAR', 'QAR', '🇶🇦', 4),
  ('SA', 'saudi-arabia', 'Saudi Arabia', 'السعودية', 'SAR', 'SAR', '🇸🇦', 5)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  currency_code = EXCLUDED.currency_code,
  currency_symbol = EXCLUDED.currency_symbol,
  flag_emoji = EXCLUDED.flag_emoji,
  display_order = EXCLUDED.display_order;

-- Seed payment gateway blueprints (ALL disabled until merchant onboarding & server secrets verified)
INSERT INTO public.payment_gateways (id, country_code, provider_name, currency_code, is_enabled, compliance_status, merchant_eligibility_note, env_secret_names)
VALUES
  ('bd-sslcommerz', 'BD', 'SSLCommerz / bKash Merchant', 'BDT', false, 'configuration_required', 'Requires Bangladesh registered merchant account, SSLCommerz store ID/password, and IPN webhook verification.', ARRAY['SSLCOMMERZ_STORE_ID', 'SSLCOMMERZ_STORE_PASS']),
  ('pk-payfast', 'PK', 'PayFast / JazzCash / EasyPaisa', 'PKR', false, 'configuration_required', 'Requires Pakistan business KYC and merchant API credentials with server-side hash verification.', ARRAY['PAYFAST_MERCHANT_ID', 'PAYFAST_SECURED_KEY']),
  ('ae-stripe-telr', 'AE', 'Stripe UAE / Telr', 'AED', false, 'configuration_required', 'Requires UAE trade license and verified merchant account with signed webhook secret.', ARRAY['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET']),
  ('qa-myfatoorah', 'QA', 'MyFatoorah / SkipCash', 'QAR', false, 'configuration_required', 'Requires Qatar commercial registration and live gateway API key stored server-side.', ARRAY['MYFATOORAH_API_KEY']),
  ('sa-moyasar', 'SA', 'Moyasar / HyperPay', 'SAR', false, 'configuration_required', 'Requires Saudi CR/merchant onboarding, mada/Apple Pay activation, and server-side webhook secret.', ARRAY['MOYASAR_SECRET_KEY'])
ON CONFLICT (id) DO NOTHING;
