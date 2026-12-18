import { Router } from 'express';
import type { Request, Response } from 'express';
import { SUPPORTED_COUNTRIES } from '../data/countries.ts';
import type { CountryCode } from '../data/countries.ts';
import { ALL_MARKETPLACE_SEED, PAYMENT_GATEWAYS_SEED } from '../data/marketplaceSeed.ts';

export const marketplaceRouter = Router();

const VALID_COUNTRY_CODES = new Set<CountryCode>(['BD', 'PK', 'AE', 'QA', 'SA']);
const VALID_ITEM_TYPES = new Set(['ai_tool', 'ott_provider', 'digital_product']);
const VALID_LINK_KINDS = new Set(['affiliate', 'official', 'sponsored']);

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
 * (e.g. x-vercel-ip-country / cf-ipcountry). Never calls third-party IP trackers or forces redirects.
 */
marketplaceRouter.get('/geo-suggest', (req: Request, res: Response) => {
  const headerCountry = String(
    req.headers['x-vercel-ip-country'] ||
      req.headers['cf-ipcountry'] ||
      req.headers['x-geo-country'] ||
      ''
  )
    .trim()
    .toUpperCase() as CountryCode;

  if (VALID_COUNTRY_CODES.has(headerCountry)) {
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
    !VALID_COUNTRY_CODES.has(countryCode as CountryCode) ||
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
