import { CountryCode, SUPPORTED_COUNTRIES } from '../data/countries';
import { ALL_MARKETPLACE_SEED, PAYMENT_GATEWAYS_SEED } from '../data/marketplaceSeed';
import {
  AffiliateClickSummary,
  CountryOffer,
  MarketplaceItem,
  MarketplaceItemType,
  PaymentGatewayConfig,
} from '../data/marketplaceTypes';
import { supabase } from './supabaseClient';

/**
 * Validates outbound URLs strictly to allow only http:, https:, or safe relative app paths.
 * Blocks javascript:, data:, vbscript:, and protocol-relative bypasses.
 */
export function sanitizeMarketplaceUrl(rawUrl: string | null | undefined): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Allow safe internal relative paths like /contact/ or /blog/
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function isExternalUrl(url: string): boolean {
  return url.startsWith('https://') || url.startsWith('http://');
}

export interface MarketplaceOutboundLink {
  url: string;
  kind: 'affiliate' | 'official' | 'sponsored';
  rel: string;
}

/**
 * Resolves the outbound CTA URL for a specific item & country.
 * Prioritizes verified country affiliate URL (clearly marked rel="sponsored noopener noreferrer"),
 * otherwise falls back to official provider URL.
 */
export function resolveOutboundLink(
  item: MarketplaceItem,
  countryCode: CountryCode
): MarketplaceOutboundLink {
  const offer = item.countryOffers[countryCode];
  const safeAffiliate = sanitizeMarketplaceUrl(offer?.affiliateUrl);

  if (safeAffiliate && isExternalUrl(safeAffiliate)) {
    return {
      url: safeAffiliate,
      kind: item.isSponsored ? 'sponsored' : 'affiliate',
      rel: 'noopener noreferrer sponsored nofollow',
    };
  }

  const safeOfficial = sanitizeMarketplaceUrl(offer?.officialOverrideUrl || item.officialUrl);
  return {
    url: safeOfficial || '/contact/',
    kind: item.isSponsored ? 'sponsored' : 'official',
    rel: item.isSponsored
      ? 'noopener noreferrer sponsored nofollow'
      : isExternalUrl(safeOfficial)
        ? 'noopener noreferrer'
        : '',
  };
}

/**
 * Non-blocking click beacon for affiliate / official outbound link attribution.
 * Strictly zero PII, zero cookies, zero filenames or user inputs.
 */
export function recordOutboundClick(
  item: MarketplaceItem,
  countryCode: CountryCode,
  linkKind: 'affiliate' | 'official' | 'sponsored',
  targetUrl: string
): void {
  if (typeof window === 'undefined') return;
  let targetHost = 'internal';
  try {
    if (isExternalUrl(targetUrl)) {
      targetHost = new URL(targetUrl).hostname;
    }
  } catch {
    targetHost = 'unknown';
  }

  const payload = {
    item_slug: item.slug.slice(0, 120),
    item_type: item.itemType,
    country_code: countryCode,
    link_kind: linkKind,
    target_host: targetHost.slice(0, 200),
    referrer_path: window.location.pathname.slice(0, 200),
  };

  // Fire-and-forget to local API route if available
  try {
    if (typeof fetch === 'function') {
      fetch('/api/marketplace/click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {
        // Static export hosts have no /api server — fall back silently
      });
    }
  } catch {
    // ignore
  }

  // Also record to Supabase affiliate_clicks if schema is live
  supabase
    .from('affiliate_clicks')
    .insert(payload)
    .then(
      () => {},
      () => {}
    );
}

export interface CatalogFetchResult {
  items: MarketplaceItem[];
  source: 'supabase' | 'seed';
  note?: string;
}

const CURRENCY_BY_CODE: Record<CountryCode, 'BDT' | 'PKR' | 'AED' | 'QAR' | 'SAR'> = {
  BD: 'BDT',
  PK: 'PKR',
  AE: 'AED',
  QA: 'QAR',
  SA: 'SAR',
};

function mapDbRowToMarketplaceItem(
  row: Record<string, unknown>,
  offerRows: Record<string, unknown>[]
): MarketplaceItem {
  const offersMap = {} as Record<CountryCode, CountryOffer>;
  for (const country of SUPPORTED_COUNTRIES) {
    const matched = offerRows.find((o) => o.country_code === country.code);
    if (matched) {
      offersMap[country.code] = {
        countryCode: country.code,
        isAvailable: Boolean(matched.is_available),
        availabilityNote: String(matched.availability_note || ''),
        currencyCode: (matched.currency_code as CountryOffer['currencyCode']) || CURRENCY_BY_CODE[country.code],
        priceAmount:
          matched.price_amount !== null && matched.price_amount !== undefined
            ? Number(matched.price_amount)
            : null,
        originalPriceAmount:
          matched.original_price_amount !== null && matched.original_price_amount !== undefined
            ? Number(matched.original_price_amount)
            : null,
        billingPeriod: matched.billing_period ? String(matched.billing_period) : undefined,
        priceVerified: Boolean(matched.price_verified),
        plans: Array.isArray(matched.plans_json)
          ? (matched.plans_json as CountryOffer['plans'])
          : undefined,
        affiliateUrl: matched.affiliate_url ? String(matched.affiliate_url) : null,
        affiliateNetwork: matched.affiliate_network ? String(matched.affiliate_network) : null,
        officialOverrideUrl: matched.official_override_url
          ? String(matched.official_override_url)
          : null,
        genuineDiscountNote: matched.genuine_discount_note
          ? String(matched.genuine_discount_note)
          : null,
        lastPriceVerifiedAt: matched.last_price_verified_at
          ? String(matched.last_price_verified_at)
          : null,
      };
    } else {
      offersMap[country.code] = {
        countryCode: country.code,
        isAvailable: false,
        availabilityNote: 'Not currently configured for this country.',
        currencyCode: CURRENCY_BY_CODE[country.code],
        priceAmount: null,
        priceVerified: false,
        affiliateUrl: null,
        lastPriceVerifiedAt: null,
      };
    }
  }

  return {
    id: String(row.id),
    slug: String(row.slug),
    itemType: row.item_type as MarketplaceItemType,
    name: String(row.name),
    shortDescription: String(row.short_description || ''),
    fullDescription: String(row.full_description || row.short_description || ''),
    primaryCategory: String(row.primary_category || 'General'),
    categories: Array.isArray(row.categories) ? row.categories.map(String) : [],
    filterTags: Array.isArray(row.filter_tags) ? row.filter_tags.map(String) : [],
    brandMonogram: String(row.name || 'PB')
      .replace(/[^A-Za-z0-9]/g, '')
      .slice(0, 2)
      .toUpperCase() || 'PB',
    logoUrl: row.logo_url ? String(row.logo_url) : null,
    accentColor: String(row.accent_color || '#4F46E5'),
    officialUrl: sanitizeMarketplaceUrl(String(row.official_url || '/contact/')) || '/contact/',
    supportedDevices: Array.isArray(row.supported_devices)
      ? row.supported_devices.map(String)
      : undefined,
    planSummary: String(row.plan_summary || 'Verify plan on official provider site'),
    hasFreeTier:
      row.has_free_tier === null || row.has_free_tier === undefined
        ? null
        : Boolean(row.has_free_tier),
    isEditorialPick: Boolean(row.is_editorial_pick),
    isSponsored: Boolean(row.is_sponsored),
    sponsoredLabel: row.sponsored_label ? String(row.sponsored_label) : null,
    sponsoredRank:
      row.sponsored_rank !== null && row.sponsored_rank !== undefined
        ? Number(row.sponsored_rank)
        : null,
    resellerEnabled: Boolean(row.reseller_enabled),
    resellerAuthorizationNote: row.reseller_authorization_note
      ? String(row.reseller_authorization_note)
      : null,
    verificationStatus:
      (row.verification_status as MarketplaceItem['verificationStatus']) || 'editorial',
    lastVerifiedDate: row.last_verified_date
      ? String(row.last_verified_date)
      : '2026-12-18',
    status: (row.status as MarketplaceItem['status']) || 'published',
    displayOrder: Number(row.display_order || 0),
    countryOffers: offersMap,
    isCheckoutReady: false,
  };
}

/**
 * Fetches marketplace catalog from Supabase with automatic fallback to curated seed catalog
 * if the migration table has not yet been applied or is empty.
 */
export async function fetchMarketplaceCatalog(
  itemType?: MarketplaceItemType,
  includeDrafts = false
): Promise<CatalogFetchResult> {
  try {
    let query = supabase
      .from('marketplace_items')
      .select('*')
      .order('display_order', { ascending: true });

    if (itemType) {
      query = query.eq('item_type', itemType);
    }
    if (!includeDrafts) {
      query = query.eq('status', 'published');
    }

    const { data: itemsData, error: itemsError } = await query;

    if (itemsError || !itemsData || itemsData.length === 0) {
      const filtered = itemType
        ? ALL_MARKETPLACE_SEED.filter((i) => i.itemType === itemType)
        : ALL_MARKETPLACE_SEED;
      return {
        items: filtered,
        source: 'seed',
        note: itemsError
          ? 'Using curated verified baseline catalog until Supabase marketplace migration is applied.'
          : 'No database rows found yet — displaying curated baseline catalog.',
      };
    }

    const itemIds = itemsData.map((r) => String(r.id));
    const { data: offersData } = await supabase
      .from('marketplace_country_offers')
      .select('*')
      .in('item_id', itemIds);

    const groupedOffers = new Map<string, Record<string, unknown>[]>();
    for (const offer of offersData || []) {
      const id = String(offer.item_id);
      const list = groupedOffers.get(id) || [];
      list.push(offer as Record<string, unknown>);
      groupedOffers.set(id, list);
    }

    const mapped = itemsData.map((row) =>
      mapDbRowToMarketplaceItem(row as Record<string, unknown>, groupedOffers.get(String(row.id)) || [])
    );

    return { items: mapped, source: 'supabase' };
  } catch {
    const filtered = itemType
      ? ALL_MARKETPLACE_SEED.filter((i) => i.itemType === itemType)
      : ALL_MARKETPLACE_SEED;
    return {
      items: filtered,
      source: 'seed',
      note: 'Offline/static baseline catalog active.',
    };
  }
}

export async function saveMarketplaceItemAdmin(
  item: Partial<MarketplaceItem> & {
    slug: string;
    name: string;
    itemType: MarketplaceItemType;
    shortDescription: string;
    primaryCategory: string;
  }
): Promise<{ success: boolean; error?: string; id?: string }> {
  const safeOfficial = sanitizeMarketplaceUrl(item.officialUrl);
  const payload = {
    slug: item.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
    item_type: item.itemType,
    name: item.name.trim(),
    short_description: item.shortDescription.trim(),
    full_description: item.fullDescription?.trim() || item.shortDescription.trim(),
    primary_category: item.primaryCategory.trim(),
    categories: item.categories || [item.primaryCategory.trim()],
    filter_tags: item.filterTags || [],
    accent_color: item.accentColor || '#4F46E5',
    official_url: safeOfficial || null,
    supported_devices: item.supportedDevices || [],
    plan_summary: item.planSummary || 'Verify plan on official site',
    has_free_tier: item.hasFreeTier ?? null,
    is_editorial_pick: Boolean(item.isEditorialPick),
    is_sponsored: Boolean(item.isSponsored),
    sponsored_label: item.isSponsored ? item.sponsoredLabel || 'Sponsored' : null,
    reseller_enabled: Boolean(item.resellerEnabled),
    reseller_authorization_note: item.resellerAuthorizationNote || null,
    verification_status: item.verificationStatus || 'editorial',
    last_verified_date: item.lastVerifiedDate || new Date().toISOString().slice(0, 10),
    status: item.status || 'published',
    display_order: item.displayOrder ?? 100,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('marketplace_items')
    .upsert(payload, { onConflict: 'slug' })
    .select('id')
    .single();

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true, id: String(data.id) };
}

export async function saveCountryOfferAdmin(
  itemId: string,
  offer: CountryOffer
): Promise<{ success: boolean; error?: string }> {
  const safeAffiliate = sanitizeMarketplaceUrl(offer.affiliateUrl);
  const safeOverride = sanitizeMarketplaceUrl(offer.officialOverrideUrl);

  const payload = {
    item_id: itemId,
    country_code: offer.countryCode,
    is_available: offer.isAvailable,
    availability_note: offer.availabilityNote || null,
    currency_code: offer.currencyCode,
    price_amount: offer.priceAmount,
    original_price_amount: offer.originalPriceAmount ?? null,
    billing_period: offer.billingPeriod || null,
    price_verified: Boolean(offer.priceVerified),
    affiliate_url: safeAffiliate || null,
    affiliate_network: offer.affiliateNetwork || null,
    official_override_url: safeOverride || null,
    genuine_discount_note: offer.genuineDiscountNote || null,
    last_price_verified_at: offer.lastPriceVerifiedAt || null,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from('marketplace_country_offers')
    .upsert(payload, { onConflict: 'item_id,country_code' });

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

export async function fetchPaymentGateways(): Promise<{
  gateways: PaymentGatewayConfig[];
  source: 'supabase' | 'seed';
}> {
  try {
    const { data, error } = await supabase.from('payment_gateways').select('*');
    if (error || !data || data.length === 0) {
      return { gateways: PAYMENT_GATEWAYS_SEED, source: 'seed' };
    }
    return {
      source: 'supabase',
      gateways: data.map((row) => ({
        id: String(row.id),
        countryCode: row.country_code as CountryCode,
        providerName: String(row.provider_name),
        currencyCode: row.currency_code as PaymentGatewayConfig['currencyCode'],
        isEnabled: Boolean(row.is_enabled),
        complianceStatus: row.compliance_status as PaymentGatewayConfig['complianceStatus'],
        merchantEligibilityNote: String(row.merchant_eligibility_note || ''),
        envSecretNames: Array.isArray(row.env_secret_names)
          ? row.env_secret_names.map(String)
          : [],
      })),
    };
  } catch {
    return { gateways: PAYMENT_GATEWAYS_SEED, source: 'seed' };
  }
}

export async function fetchClickSummariesAdmin(): Promise<AffiliateClickSummary[]> {
  try {
    const { data, error } = await supabase
      .from('affiliate_clicks')
      .select('item_slug, country_code, link_kind')
      .order('created_at', { ascending: false })
      .limit(1000);

    if (error || !data) return [];

    const counts = new Map<string, AffiliateClickSummary>();
    for (const row of data) {
      const key = `${row.item_slug}|${row.country_code}|${row.link_kind}`;
      const existing = counts.get(key);
      if (existing) {
        existing.clicks += 1;
      } else {
        counts.set(key, {
          itemSlug: String(row.item_slug),
          countryCode: row.country_code as CountryCode,
          linkKind: row.link_kind as AffiliateClickSummary['linkKind'],
          clicks: 1,
        });
      }
    }
    return Array.from(counts.values()).sort((a, b) => b.clicks - a.clicks);
  } catch {
    return [];
  }
}
