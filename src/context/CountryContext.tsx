import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  COUNTRY_BY_CODE,
  CountryCode,
  DEFAULT_COUNTRY_CODE,
  MarketCountry,
  SUPPORTED_COUNTRIES,
} from '../data/countries';

const STORAGE_KEY = 'playbeat_preferred_country';

interface CountryContextValue {
  country: MarketCountry;
  countryCode: CountryCode;
  setCountryCode: (code: CountryCode) => void;
  suggestedCountry: MarketCountry | null;
  dismissSuggestion: () => void;
  acceptSuggestion: () => void;
  allCountries: MarketCountry[];
}

const CountryContext = createContext<CountryContextValue>({
  country: COUNTRY_BY_CODE[DEFAULT_COUNTRY_CODE],
  countryCode: DEFAULT_COUNTRY_CODE,
  setCountryCode: () => {},
  suggestedCountry: null,
  dismissSuggestion: () => {},
  acceptSuggestion: () => {},
  allCountries: SUPPORTED_COUNTRIES,
});

function isValidCountryCode(val: string | null | undefined): val is CountryCode {
  return val === 'BD' || val === 'PK' || val === 'AE' || val === 'QA' || val === 'SA';
}

export const CountryProvider: React.FC<{
  initialCountryCode?: CountryCode;
  children: React.ReactNode;
}> = ({ initialCountryCode, children }) => {
  const [countryCode, setCountryCodeState] = useState<CountryCode>(() => {
    if (initialCountryCode && isValidCountryCode(initialCountryCode)) {
      return initialCountryCode;
    }
    if (typeof window !== 'undefined') {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (isValidCountryCode(stored)) return stored;
      } catch {
        // ignore storage errors
      }
    }
    return DEFAULT_COUNTRY_CODE;
  });

  const [suggestedCountry, setSuggestedCountry] = useState<MarketCountry | null>(null);

  // Sync if URL explicitly targets a country landing page
  useEffect(() => {
    if (initialCountryCode && isValidCountryCode(initialCountryCode)) {
      setCountryCodeState(initialCountryCode);
    }
  }, [initialCountryCode]);

  // Optional non-intrusive IP-based country suggestion (never forces switch or blocks VPNs)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let savedPref: string | null = null;
    try {
      savedPref = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      savedPref = null;
    }
    // Only suggest if user hasn't already chosen a preferred country
    if (isValidCountryCode(savedPref)) return;

    const controller = new AbortController();
    fetch('/api/marketplace/geo-suggest', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { suggestedCountryCode?: string } | null) => {
        if (
          data?.suggestedCountryCode &&
          isValidCountryCode(data.suggestedCountryCode) &&
          data.suggestedCountryCode !== countryCode
        ) {
          setSuggestedCountry(COUNTRY_BY_CODE[data.suggestedCountryCode]);
        }
      })
      .catch(() => {
        // Silently ignore on static deployments without edge geo header API
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCountryCode = (code: CountryCode) => {
    if (!isValidCountryCode(code)) return;
    setCountryCodeState(code);
    setSuggestedCountry(null);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, code);
      } catch {
        // ignore
      }
    }
  };

  const dismissSuggestion = () => setSuggestedCountry(null);
  const acceptSuggestion = () => {
    if (suggestedCountry) {
      setCountryCode(suggestedCountry.code);
    }
  };

  return (
    <CountryContext.Provider
      value={{
        country: COUNTRY_BY_CODE[countryCode],
        countryCode,
        setCountryCode,
        suggestedCountry,
        dismissSuggestion,
        acceptSuggestion,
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
