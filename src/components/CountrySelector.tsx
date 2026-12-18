import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useCountry } from '../context/CountryContext';
import { MarketCountry } from '../data/countries';

interface CountrySelectorProps {
  onCountrySelected?: (country: MarketCountry) => void;
  compact?: boolean;
}

export const CountrySelector: React.FC<CountrySelectorProps> = ({
  onCountrySelected,
  compact = false,
}) => {
  const { country, setCountryCode, allCountries } = useCountry();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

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

  const handleSelect = (item: MarketCountry) => {
    setCountryCode(item.code);
    setOpen(false);
    onCountrySelected?.(item);
  };

  return (
    <div ref={wrapperRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Select country and currency (current: ${country.name}, ${country.currencyCode})`}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
          compact ? 'px-2 py-1.5' : 'px-2.5 py-1.5'
        }`}
      >
        <span aria-hidden="true" className="text-sm leading-none">
          {country.flag}
        </span>
        <span className={compact ? 'hidden sm:inline' : ''}>{country.currencyCode}</span>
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
            aria-label="Choose your country"
            className="absolute right-0 mt-2 w-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl shadow-slate-900/10 dark:shadow-black/40 p-2 z-50"
          >
            <div className="px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 mb-1">
              <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>Select Market &amp; Currency</span>
            </div>

            <div className="space-y-0.5">
              {allCountries.map((item) => {
                const isSelected = item.code === country.code;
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
                          {item.currencyCode} ({item.currencySymbol})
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
              })}
            </div>

            <div className="mt-1.5 pt-1.5 px-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Saved locally in your browser. Switch markets manually anytime.
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
