import { GLOBAL_COUNTRY_BY_CODE } from '../data/globalCountries.ts';

export type FxRateSource = 'live-cached' | 'reference-snapshot';

export interface FxRateSnapshot {
  base: 'USD';
  rates: Record<string, number>;
  source: FxRateSource;
  lastUpdated: string; // ISO timestamp
}

const FX_STORAGE_KEY = 'playbeat_fx_rates_cache_v1';
const FX_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

/**
 * Honest reference fallback rates relative to 1 USD (used only if live FX proxy is unreachable).
 * Always clearly labeled as display-only reference estimates, never checkout prices.
 */
export const FALLBACK_FX_RATES_USD: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  CAD: 1.39,
  AUD: 1.53,
  NZD: 1.68,
  JPY: 151.0,
  KRW: 1380.0,
  CNY: 7.22,
  HKD: 7.78,
  TWD: 32.1,
  SGD: 1.34,
  MYR: 4.42,
  THB: 34.1,
  IDR: 15800.0,
  PHP: 58.2,
  VND: 25300.0,
  INR: 84.4,
  PKR: 278.0,
  BDT: 119.5,
  LKR: 293.0,
  NPR: 135.0,
  AED: 3.6725,
  SAR: 3.75,
  QAR: 3.64,
  KWD: 0.307,
  BHD: 0.377,
  OMR: 0.385,
  JOD: 0.709,
  EGP: 49.2,
  MAD: 9.95,
  ZAR: 18.0,
  NGN: 1650.0,
  KES: 129.0,
  GHS: 16.0,
  BRL: 5.75,
  MXN: 20.1,
  ARS: 1000.0,
  CLP: 960.0,
  COP: 4380.0,
  PEN: 3.78,
  TRY: 34.4,
  PLN: 4.02,
  SEK: 10.65,
  NOK: 10.95,
  DKK: 6.86,
  CHF: 0.88,
  CZK: 23.3,
  HUF: 374.0,
  RON: 4.58,
  UAH: 41.4,
  ILS: 3.72,
  XOF: 603.0,
  XAF: 603.0,
  XCD: 2.7,
};

export const FALLBACK_FX_SNAPSHOT: FxRateSnapshot = {
  base: 'USD',
  rates: FALLBACK_FX_RATES_USD,
  source: 'reference-snapshot',
  lastUpdated: '2026-12-18T00:00:00.000Z',
};

const ZERO_DECIMAL_CURRENCIES = new Set([
  'JPY',
  'KRW',
  'VND',
  'IDR',
  'CLP',
  'PYG',
  'UGX',
  'RWF',
  'BIF',
  'GNF',
  'KMF',
]);

export function formatMoney(
  amount: number,
  currencyCode: string,
  locale = 'en-US'
): string {
  const code = currencyCode.toUpperCase();
  const maxDigits = ZERO_DECIMAL_CURRENCIES.has(code) ? 0 : 2;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      maximumFractionDigits: maxDigits,
      minimumFractionDigits: maxDigits,
    }).format(amount);
  } catch {
    return `${code} ${amount.toLocaleString('en-US', {
      maximumFractionDigits: maxDigits,
      minimumFractionDigits: maxDigits,
    })}`;
  }
}

export function convertUsdToCurrency(
  amountUsd: number,
  targetCurrency: string,
  rates: Record<string, number>
): number | null {
  const code = targetCurrency.toUpperCase();
  if (code === 'USD') return amountUsd;
  const rate = rates[code];
  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
    return null;
  }
  return amountUsd * rate;
}

export function convertBetweenCurrencies(
  amount: number,
  fromCode: string,
  toCode: string,
  rates: Record<string, number>
): number | null {
  const from = fromCode.toUpperCase();
  const to = toCode.toUpperCase();
  if (from === to) return amount;
  const fromRate = from === 'USD' ? 1 : rates[from];
  const toRate = to === 'USD' ? 1 : rates[to];
  if (!fromRate || !toRate || fromRate <= 0 || toRate <= 0) return null;
  return (amount / fromRate) * toRate;
}

export function readCachedFxSnapshot(): FxRateSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(FX_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FxRateSnapshot;
    if (
      parsed &&
      parsed.base === 'USD' &&
      parsed.rates &&
      typeof parsed.lastUpdated === 'string' &&
      Date.now() - Date.parse(parsed.lastUpdated) < FX_TTL_MS
    ) {
      return parsed;
    }
  } catch {
    // ignore invalid cache
  }
  return null;
}

export async function fetchFxRatesClient(): Promise<FxRateSnapshot> {
  const cached = readCachedFxSnapshot();
  if (cached) return cached;

  if (typeof window === 'undefined') {
    return FALLBACK_FX_SNAPSHOT;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('/api/marketplace/fx-rates', { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return FALLBACK_FX_SNAPSHOT;

    const data = (await res.json()) as Partial<FxRateSnapshot>;
    if (data && data.rates && typeof data.rates === 'object' && typeof data.lastUpdated === 'string') {
      const snapshot: FxRateSnapshot = {
        base: 'USD',
        rates: { ...FALLBACK_FX_RATES_USD, ...data.rates, USD: 1 },
        source: data.source === 'live-cached' ? 'live-cached' : 'reference-snapshot',
        lastUpdated: data.lastUpdated,
      };
      try {
        window.localStorage.setItem(FX_STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // ignore quota errors
      }
      return snapshot;
    }
  } catch {
    // Silently fall back to honest reference snapshot on static-only hosts
  }

  return FALLBACK_FX_SNAPSHOT;
}

const TIMEZONE_COUNTRY_HINTS: Record<string, string> = {
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Sao_Paulo': 'BR',
  'America/Mexico_City': 'MX',
  'Europe/London': 'GB',
  'Europe/Berlin': 'DE',
  'Europe/Paris': 'FR',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL',
  'Europe/Zurich': 'CH',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Warsaw': 'PL',
  'Europe/Istanbul': 'TR',
  'Asia/Dubai': 'AE',
  'Asia/Riyadh': 'SA',
  'Asia/Qatar': 'QA',
  'Asia/Kuwait': 'KW',
  'Asia/Bahrain': 'BH',
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Asia/Dhaka': 'BD',
  'Asia/Karachi': 'PK',
  'Asia/Singapore': 'SG',
  'Asia/Kuala_Lumpur': 'MY',
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Asia/Bangkok': 'TH',
  'Asia/Jakarta': 'ID',
  'Asia/Manila': 'PH',
  'Asia/Ho_Chi_Minh': 'VN',
  'Asia/Hong_Kong': 'HK',
  'Asia/Taipei': 'TW',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Pacific/Auckland': 'NZ',
  'Africa/Johannesburg': 'ZA',
  'Africa/Cairo': 'EG',
  'Africa/Lagos': 'NG',
  'Africa/Nairobi': 'KE',
};

/**
 * Sensible browser locale & timezone fallback detector (returns null if uncertain; caller defaults to US/USD).
 */
export function detectCountryFromBrowser(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const lang = navigator.language || '';
    const regionPart = lang.split('-')[1]?.toUpperCase();
    if (regionPart && GLOBAL_COUNTRY_BY_CODE[regionPart]) {
      return regionPart;
    }
  } catch {
    // ignore
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_COUNTRY_HINTS[tz]) {
      return TIMEZONE_COUNTRY_HINTS[tz];
    }
  } catch {
    // ignore
  }

  return null;
}
