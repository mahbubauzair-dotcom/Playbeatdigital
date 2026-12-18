import { Router } from 'express';
import type { Request, Response } from 'express';
import { SUPPORTED_COUNTRIES } from '../data/countries.ts';
import type { CountryCode } from '../data/countries.ts';
import { GLOBAL_COUNTRIES, isValidIsoCountry } from '../data/globalCountries.ts';
import {
  GAMING_CATALOG,
  GAMING_CATEGORIES,
  GAMING_TRENDING_LIST,
} from '../data/gamingCatalog.ts';
import { ALL_MARKETPLACE_SEED, PAYMENT_GATEWAYS_SEED } from '../data/marketplaceSeed.ts';
import {
  FALLBACK_FX_RATES_USD,
  FALLBACK_FX_SNAPSHOT,
} from '../lib/currencyEngine.ts';
import type { FxRateSnapshot } from '../lib/currencyEngine.ts';

export const marketplaceRouter = Router();

const VALID_COUNTRY_CODES = new Set<CountryCode>(['BD', 'PK', 'AE', 'QA', 'SA']);
const VALID_ITEM_TYPES = new Set(['ai_tool', 'ott_provider', 'digital_product', 'gaming']);
const VALID_LINK_KINDS = new Set(['affiliate', 'official', 'sponsored']);

// 6-hour in-memory FX cache (display-only estimates; zero secrets)
const FX_CACHE_TTL_MS = 1000 * 60 * 60 * 6;
let cachedFxSnapshot: FxRateSnapshot = FALLBACK_FX_SNAPSHOT;
let cachedFxFetchedAt = 0;

// In-memory ring buffer strictly for development preview stats (zero PII)
const recentClicks: {
  itemSlug: string;
  itemType: string;
  countryCode: string;
  linkKind: string;
  targetHost: string;
  timestamp: string;
}[] = [];

/**
 * Optional IP-based country suggestion derived solely from reverse-proxy country headers
 * (e.g. x-vercel-ip-country / cf-ipcountry). Supports any valid ISO 3166-1 country code.
 * Never calls third-party IP trackers or forces redirects.
 */
marketplaceRouter.get('/geo-suggest', (req: Request, res: Response) => {
  const headerCountry = String(
    req.headers['x-vercel-ip-country'] ||
      req.headers['cf-ipcountry'] ||
      req.headers['x-geo-country'] ||
      ''
  )
    .trim()
    .toUpperCase();

  if (headerCountry && isValidIsoCountry(headerCountry)) {
    res.json({
      suggestedCountryCode: headerCountry,
      source: 'proxy-header',
    });
    return;
  }

  res.json({
    suggestedCountryCode: null,
    source: 'unavailable',
  });
});

/**
 * Cached foreign exchange reference rates relative to USD for display-only estimates.
 * Fetches open.er-api.com with a strict 5s timeout and falls back honestly to reference snapshot.
 */
marketplaceRouter.get('/fx-rates', async (_req: Request, res: Response) => {
  const now = Date.now();
  if (cachedFxFetchedAt > 0 && now - cachedFxFetchedAt < FX_CACHE_TTL_MS) {
    res.json(cachedFxSnapshot);
    return;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const upstream = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);

    if (upstream.ok) {
      const payload = (await upstream.json()) as {
        result?: string;
        rates?: Record<string, number>;
        time_last_update_utc?: string;
      };
      if (payload && payload.result === 'success' && payload.rates && typeof payload.rates === 'object') {
        const cleanRates: Record<string, number> = { ...FALLBACK_FX_RATES_USD, USD: 1 };
        for (const [code, val] of Object.entries(payload.rates)) {
          if (/^[A-Z]{3}$/.test(code) && typeof val === 'number' && Number.isFinite(val) && val > 0) {
            cleanRates[code] = val;
          }
        }
        const parsedTime = payload.time_last_update_utc
          ? Date.parse(payload.time_last_update_utc)
          : NaN;
        cachedFxSnapshot = {
          base: 'USD',
          rates: cleanRates,
          source: 'live-cached',
          lastUpdated: Number.isFinite(parsedTime)
            ? new Date(parsedTime).toISOString()
            : new Date(now).toISOString(),
        };
        cachedFxFetchedAt = now;
        res.json(cachedFxSnapshot);
        return;
      }
    }
  } catch {
    // Fall through to honest reference snapshot
  }

  cachedFxSnapshot = FALLBACK_FX_SNAPSHOT;
  cachedFxFetchedAt = now;
  res.json(cachedFxSnapshot);
});

/**
 * Public gaming catalog discovery endpoint (official links & editorial lists only).
 */
marketplaceRouter.get('/gaming/catalog', (req: Request, res: Response) => {
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const platform = typeof req.query.platform === 'string' ? req.query.platform.trim() : '';

  let items = GAMING_CATALOG;
  if (category && category !== 'gaming') {
    items = items.filter((item) => item.categoryRoutes.includes(category as never));
  }
  if (platform) {
    items = items.filter((item) =>
      item.platforms.some((p) => p.toLowerCase() === platform.toLowerCase())
    );
  }

  res.json({
    categories: GAMING_CATEGORIES,
    count: items.length,
    items,
    trending: GAMING_TRENDING_LIST,
    disclaimer:
      'Official discovery links and editorial picks only. No fabricated sales figures, CD-key stock, or fake ratings.',
  });
});

/**
 * Public catalog metadata endpoint (published entries only).
 * Never exposes protected digital product download paths or private API secrets.
 */
marketplaceRouter.get('/catalog', (req: Request, res: Response) => {
  const typeParam = typeof req.query.type === 'string' ? req.query.type : undefined;
  const countryParam =
    typeof req.query.country === 'string'
      ? (req.query.country.toUpperCase() as CountryCode)
      : undefined;

  let items = ALL_MARKETPLACE_SEED.filter((i) => i.status === 'published');
  if (typeParam && VALID_ITEM_TYPES.has(typeParam)) {
    items = items.filter((i) => i.itemType === typeParam);
  }
  if (countryParam && VALID_COUNTRY_CODES.has(countryParam)) {
    items = items.filter((i) => i.countryOffers[countryParam]?.isAvailable);
  }

  res.json({
    globalMarketCount: GLOBAL_COUNTRIES.length,
    markets: SUPPORTED_COUNTRIES.map((c) => ({
      code: c.code,
      slug: c.slug,
      name: c.name,
      currencyCode: c.currencyCode,
      currencySymbol: c.currencySymbol,
    })),
    count: items.length,
    items,
  });
});

/**
 * Non-secret payment gateway readiness status per country.
 * Gateways remain disabled until merchant eligibility & server secrets are configured.
 */
marketplaceRouter.get('/payments/status', (_req: Request, res: Response) => {
  res.json({
    gateways: PAYMENT_GATEWAYS_SEED.map((g) => ({
      id: g.id,
      countryCode: g.countryCode,
      providerName: g.providerName,
      currencyCode: g.currencyCode,
      isEnabled: g.isEnabled,
      complianceStatus: g.complianceStatus,
      merchantEligibilityNote: g.merchantEligibilityNote,
      requiredEnvVarsConfigured: g.envSecretNames.every((name) => Boolean(process.env[name])),
    })),
  });
});

/**
 * Zero-PII outbound click tracking endpoint for affiliate / official / sponsored links.
 */
marketplaceRouter.post('/click', (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const itemSlug = typeof body?.item_slug === 'string' ? body.item_slug.trim().slice(0, 120) : '';
  const itemType = typeof body?.item_type === 'string' ? body.item_type.trim() : '';
  const countryCode =
    typeof body?.country_code === 'string' ? body.country_code.trim().toUpperCase() : '';
  const linkKind = typeof body?.link_kind === 'string' ? body.link_kind.trim() : '';
  const targetHost =
    typeof body?.target_host === 'string' ? body.target_host.trim().slice(0, 200) : '';

  if (
    !itemSlug ||
    !VALID_ITEM_TYPES.has(itemType) ||
    !isValidIsoCountry(countryCode) ||
    !VALID_LINK_KINDS.has(linkKind)
  ) {
    res.status(400).json({ error: 'Invalid click event payload.' });
    return;
  }

  recentClicks.unshift({
    itemSlug,
    itemType,
    countryCode,
    linkKind,
    targetHost: targetHost || 'unknown',
    timestamp: new Date().toISOString(),
  });
  if (recentClicks.length > 500) {
    recentClicks.length = 500;
  }

  res.status(202).json({ recorded: true });
});

/**
 * Protected digital product download guard — rejects all unverified requests.
 */
marketplaceRouter.get('/downloads/:slug', (_req: Request, res: Response) => {
  res.status(403).json({
    error:
      'Paid digital downloads require a verified payment confirmation token. No files are exposed before successful checkout verification.',
  });
});
