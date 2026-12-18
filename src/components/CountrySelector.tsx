import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Globe, Search, X } from 'lucide-react';
import { useCountry } from '../context/CountryContext';
import { GlobalCountry, PINNED_GLOBAL_CODES } from '../data/globalCountries';

interface CountrySelectorProps {
  onCountrySelected?: (country: GlobalCountry) => void;
  compact?: boolean;
}

export const CountrySelector: React.FC<CountrySelectorProps> = ({
  onCountrySelected,
  compact = false,
}) => {
  const { globalCountry, setGlobalCountryCode, allGlobalCountries, fxSnapshot } = useCountry();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [open]);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const pinnedSet = new Set(PINNED_GLOBAL_CODES);
      const pinned = PINNED_GLOBAL_CODES.map((code) =>
        allGlobalCountries.find((c) => c.code === code)
      ).filter((c): c is GlobalCountry => Boolean(c));
      const rest = allGlobalCountries.filter((c) => !pinnedSet.has(c.code));
      return { pinned, rest };
    }

    const matches = allGlobalCountries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.currencyCode.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
    );
    return { pinned: [], rest: matches };
  }, [query, allGlobalCountries]);

  const handleSelect = (item: GlobalCountry) => {
    setGlobalCountryCode(item.code);
    setOpen(false);
    onCountrySelected?.(item);
  };

  const renderOption = (item: GlobalCountry) => {
    const isSelected = item.code === globalCountry.code;
    return (
      <button
        key={item.code}
        type="button"
        role="option"
        aria-selected={isSelected}
        onClick={() => handleSelect(item)}
        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
          isSelected
            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span aria-hidden="true" className="text-base leading-none shrink-0">
            {item.flag}
          </span>
          <div className="min-w-0">
            <div className="text-xs font-semibold truncate">{item.name}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {item.currencyCode} ({item.currencySymbol}) · {item.code}
            </div>
          </div>
        </div>
        {isSelected && (
          <Check
            className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0"
            aria-hidden="true"
          />
        )}
      </button>
    );
  };

  const formattedFxDate = fxSnapshot.lastUpdated
    ? new Date(fxSnapshot.lastUpdated).toISOString().slice(0, 10)
    : 'N/A';

  return (
    <div ref={wrapperRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Select country and currency (current: ${globalCountry.name}, ${globalCountry.currencyCode})`}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
          compact ? 'px-2 py-1.5' : 'px-2.5 py-1.5'
        }`}
      >
        <span aria-hidden="true" className="text-sm leading-none">
          {globalCountry.flag}
        </span>
        <span className={compact ? 'hidden sm:inline' : ''}>{globalCountry.currencyCode}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-500 dark:text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            role="listbox"
            aria-label="Choose your country and currency"
            className="absolute right-0 mt-2 w-72 sm:w-80 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl shadow-slate-900/15 dark:shadow-black/50 p-2.5 z-50"
          >
            <div className="px-1.5 pb-2 space-y-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  <span>Global Market &amp; Currency ({allGlobalCountries.length})</span>
                </span>
              </div>

              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search country, ISO, or currency..."
                  aria-label="Search country or currency"
                  className="w-full pl-8 pr-7 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear country search"
                    className="absolute right-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-1.5 max-h-64 overflow-y-auto space-y-1 pr-0.5">
              {filteredCountries.pinned.length > 0 && (
                <>
                  <div className="px-2 pt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    Popular Markets
                  </div>
                  {filteredCountries.pinned.map(renderOption)}
                  <div className="px-2 pt-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    All Countries (A–Z)
                  </div>
                </>
              )}

              {filteredCountries.rest.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  No country matched &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filteredCountries.rest.map(renderOption)
              )}
            </div>

            <div className="mt-2 pt-2 px-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 leading-snug space-y-0.5">
              <div>Saved locally in your browser. Switch markets anytime.</div>
              <div>
                FX rates: {fxSnapshot.source === 'live-cached' ? 'Live cached' : 'Reference snapshot'} ({formattedFxDate}). Estimates are display-only.
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
