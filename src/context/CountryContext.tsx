import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  COUNTRY_BY_CODE,
  CountryCode,
  DEFAULT_COUNTRY_CODE,
  MarketCountry,
  SUPPORTED_COUNTRIES,
} from '../data/countries';
import {
  GLOBAL_COUNTRIES,
  GLOBAL_COUNTRY_BY_CODE,
  GlobalCountry,
  NEUTRAL_DEFAULT_COUNTRY_CODE,
  isValidIsoCountry,
} from '../data/globalCountries';
import {
  FALLBACK_FX_SNAPSHOT,
  FxRateSnapshot,
  convertUsdToCurrency,
  detectCountryFromBrowser,
  fetchFxRatesClient,
  formatMoney,
} from '../lib/currencyEngine';

const STORAGE_KEY_GLOBAL = 'playbeat_global_country_v1';
const STORAGE_KEY_LEGACY = 'playbeat_preferred_country';

interface PriceEstimateResult {
  formatted: string;
  currencyCode: string;
  isEstimate: boolean;
  label: string;
}

interface CountryContextValue {
  // Full global 196-country state (default US / USD — never forced to BD/PK)
  globalCountry: GlobalCountry;
  globalCountryCode: string;
  setGlobalCountryCode: (code: string) => void;
  allGlobalCountries: GlobalCountry[];
  suggestedGlobalCountry: GlobalCountry | null;
  dismissSuggestion: () => void;
  acceptSuggestion: () => void;

  // FX rate engine state
  fxSnapshot: FxRateSnapshot;
  formatEstimateFromUsd: (amountUsd: number, verifiedLocalAmount?: number | null, verifiedLocalCurrency?: string | null) => PriceEstimateResult;

  // Backwards-compatible 5-market regional OTT context
  country: MarketCountry;
  countryCode: CountryCode;
  setCountryCode: (code: CountryCode) => void;
  suggestedCountry: MarketCountry | null;
  allCountries: MarketCountry[];
}

function isLegacyMarketCode(val: string | null | undefined): val is CountryCode {
  return val === 'BD' || val === 'PK' || val === 'AE' || val === 'QA' || val === 'SA';
}

const defaultGlobal = GLOBAL_COUNTRY_BY_CODE[NEUTRAL_DEFAULT_COUNTRY_CODE];

const CountryContext = createContext<CountryContextValue>({
  globalCountry: defaultGlobal,
  globalCountryCode: NEUTRAL_DEFAULT_COUNTRY_CODE,
  setGlobalCountryCode: () => {},
  allGlobalCountries: GLOBAL_COUNTRIES,
  suggestedGlobalCountry: null,
  dismissSuggestion: () => {},
  acceptSuggestion: () => {},
  fxSnapshot: FALLBACK_FX_SNAPSHOT,
  formatEstimateFromUsd: (usd) => ({
    formatted: formatMoney(usd, 'USD', 'en-US'),
    currencyCode: 'USD',
    isEstimate: false,
    label: 'Ref. USD',
  }),
  country: COUNTRY_BY_CODE[DEFAULT_COUNTRY_CODE],
  countryCode: DEFAULT_COUNTRY_CODE,
  setCountryCode: () => {},
  suggestedCountry: null,
  allCountries: SUPPORTED_COUNTRIES,
});

export const CountryProvider: React.FC<{
  initialCountryCode?: CountryCode;
  children: React.ReactNode;
}> = ({ initialCountryCode, children }) => {
  const [globalCountryCode, setGlobalCodeState] = useState<string>(() => {
    if (initialCountryCode && isValidIsoCountry(initialCountryCode)) {
      return initialCountryCode;
    }
    if (typeof window !== 'undefined') {
      try {
        const storedGlobal = window.localStorage.getItem(STORAGE_KEY_GLOBAL);
        if (isValidIsoCountry(storedGlobal)) return storedGlobal!.toUpperCase();
        const storedLegacy = window.localStorage.getItem(STORAGE_KEY_LEGACY);
        if (isValidIsoCountry(storedLegacy)) return storedLegacy!.toUpperCase();
      } catch {
        // ignore storage errors
      }
    }
    return NEUTRAL_DEFAULT_COUNTRY_CODE;
  });

  const [suggestedGlobalCountry, setSuggestedGlobalCountry] = useState<GlobalCountry | null>(null);
  const [fxSnapshot, setFxSnapshot] = useState<FxRateSnapshot>(FALLBACK_FX_SNAPSHOT);

  // Sync if URL explicitly targets one of the regional landing pages
  useEffect(() => {
    if (initialCountryCode && isValidIsoCountry(initialCountryCode)) {
      setGlobalCodeState(initialCountryCode);
    }
  }, [initialCountryCode]);

  // Load cached FX rates (display-only estimates)
  useEffect(() => {
    let active = true;
    fetchFxRatesClient().then((snap) => {
      if (active) setFxSnapshot(snap);
    });
    return () => {
      active = false;
    };
  }, []);

  // Optional non-intrusive IP / browser suggestion (never forces switch, never defaults to BD/PK)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_GLOBAL) || window.localStorage.getItem(STORAGE_KEY_LEGACY);
      if (isValidIsoCountry(saved)) return;
    } catch {
      // ignore
    }

    const controller = new AbortController();
    fetch('/api/marketplace/geo-suggest', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { suggestedCountryCode?: string | null } | null) => {
        const detected =
          data?.suggestedCountryCode && isValidIsoCountry(data.suggestedCountryCode)
            ? data.suggestedCountryCode.toUpperCase()
            : detectCountryFromBrowser();

        if (detected && isValidIsoCountry(detected) && detected !== NEUTRAL_DEFAULT_COUNTRY_CODE) {
          setSuggestedGlobalCountry(GLOBAL_COUNTRY_BY_CODE[detected]);
        }
      })
      .catch(() => {
        const browserHint = detectCountryFromBrowser();
        if (browserHint && isValidIsoCountry(browserHint) && browserHint !== NEUTRAL_DEFAULT_COUNTRY_CODE) {
          setSuggestedGlobalCountry(GLOBAL_COUNTRY_BY_CODE[browserHint]);
        }
      });

    return () => controller.abort();
  }, []);

  const setGlobalCountryCode = (code: string) => {
    const upper = code.toUpperCase();
    if (!isValidIsoCountry(upper)) return;
    setGlobalCodeState(upper);
    setSuggestedGlobalCountry(null);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY_GLOBAL, upper);
        window.localStorage.setItem(STORAGE_KEY_LEGACY, upper);
      } catch {
        // ignore
      }
    }
  };

  const setCountryCode = (code: CountryCode) => {
    setGlobalCountryCode(code);
  };

  const dismissSuggestion = () => setSuggestedGlobalCountry(null);
  const acceptSuggestion = () => {
    if (suggestedGlobalCountry) {
      setGlobalCountryCode(suggestedGlobalCountry.code);
    }
  };

  const globalCountry = GLOBAL_COUNTRY_BY_CODE[globalCountryCode] || defaultGlobal;
  const legacyCode: CountryCode = isLegacyMarketCode(globalCountryCode)
    ? globalCountryCode
    : DEFAULT_COUNTRY_CODE;
  const suggestedCountry =
    suggestedGlobalCountry && isLegacyMarketCode(suggestedGlobalCountry.code)
      ? COUNTRY_BY_CODE[suggestedGlobalCountry.code]
      : null;

  const formatEstimateFromUsd = (
    amountUsd: number,
    verifiedLocalAmount?: number | null,
    verifiedLocalCurrency?: string | null
  ): PriceEstimateResult => {
    if (
      typeof verifiedLocalAmount === 'number' &&
      verifiedLocalCurrency &&
      verifiedLocalCurrency.toUpperCase() === globalCountry.currencyCode
    ) {
      return {
        formatted: formatMoney(verifiedLocalAmount, globalCountry.currencyCode, globalCountry.locale),
        currencyCode: globalCountry.currencyCode,
        isEstimate: false,
        label: 'Verified regional price',
      };
    }

    if (globalCountry.currencyCode === 'USD') {
      return {
        formatted: formatMoney(amountUsd, 'USD', 'en-US'),
        currencyCode: 'USD',
        isEstimate: false,
        label: 'Reference USD (check official store)',
      };
    }

    const converted = convertUsdToCurrency(amountUsd, globalCountry.currencyCode, fxSnapshot.rates);
    if (converted !== null) {
      return {
        formatted: `~${formatMoney(converted, globalCountry.currencyCode, globalCountry.locale)}`,
        currencyCode: globalCountry.currencyCode,
        isEstimate: true,
        label:
          fxSnapshot.source === 'live-cached'
            ? 'Display estimate (cached FX)'
            : 'Display estimate (ref. FX)',
      };
    }

    return {
      formatted: formatMoney(amountUsd, 'USD', 'en-US'),
      currencyCode: 'USD',
      isEstimate: true,
      label: 'Reference USD',
    };
  };

  return (
    <CountryContext.Provider
      value={{
        globalCountry,
        globalCountryCode: globalCountry.code,
        setGlobalCountryCode,
        allGlobalCountries: GLOBAL_COUNTRIES,
        suggestedGlobalCountry,
        dismissSuggestion,
        acceptSuggestion,
        fxSnapshot,
        formatEstimateFromUsd,
        country: COUNTRY_BY_CODE[legacyCode],
        countryCode: legacyCode,
        setCountryCode,
        suggestedCountry,
        allCountries: SUPPORTED_COUNTRIES,
      }}
    >
      {children}
    </CountryContext.Provider>
  );
};

export function useCountry(): CountryContextValue {
  return useContext(CountryContext);
}
