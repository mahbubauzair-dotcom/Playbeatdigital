import React, { useState } from 'react';
import { ArrowLeftRight, Info } from 'lucide-react';
import { useCountry } from '../context/CountryContext';
import { UNIQUE_CURRENCIES } from '../data/globalCountries';
import { convertBetweenCurrencies, formatMoney } from '../lib/currencyEngine';

export const CurrencyConverterTool: React.FC = () => {
  const { globalCountry, fxSnapshot } = useCountry();
  const [amount, setAmount] = useState('100');
  const [fromCode, setFromCode] = useState('USD');
  const [toCode, setToCode] = useState(
    globalCountry.currencyCode !== 'USD' ? globalCountry.currencyCode : 'EUR'
  );

  const numeric = Number(amount);
  const converted =
    Number.isFinite(numeric) && numeric >= 0
      ? convertBetweenCurrencies(numeric, fromCode, toCode, fxSnapshot.rates)
      : null;

  const oneUnit = convertBetweenCurrencies(1, fromCode, toCode, fxSnapshot.rates);

  const swap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
            From Currency
            <select
              value={fromCode}
              onChange={(e) => setFromCode(e.target.value)}
              className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            >
              {UNIQUE_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.sampleCountry} ({c.symbol})
                </option>
              ))}
            </select>
          </label>
          <input
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-label="Amount to convert"
            className="w-full px-3 py-2.5 text-lg font-mono font-bold tabular-nums rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
        </div>

        <button
          type="button"
          onClick={swap}
          aria-label="Swap currencies"
          className="mx-auto md:mb-6 w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 p-4 space-y-2.5">
          <label className="block text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            To Currency
            <select
              value={toCode}
              onChange={(e) => setToCode(e.target.value)}
              className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            >
              {UNIQUE_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.sampleCountry} ({c.symbol})
                </option>
              ))}
            </select>
          </label>
          <div className="w-full px-3 py-2.5 text-lg font-mono font-extrabold tabular-nums rounded-xl bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 min-h-[46px] flex items-center">
            {converted !== null
              ? `~${formatMoney(converted, toCode)}`
              : 'Rate unavailable for pair'}
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
          <span>
            {oneUnit !== null
              ? `1 ${fromCode} ≈ ${oneUnit.toLocaleString('en-US', { maximumFractionDigits: 6 })} ${toCode}`
              : 'This currency pair is not in the current FX snapshot.'}
          </span>
        </div>
        <div className="font-mono text-[11px] text-slate-500">
          {fxSnapshot.source === 'live-cached' ? 'Cached live FX' : 'Reference FX snapshot'} ·{' '}
          {fxSnapshot.lastUpdated.slice(0, 10)} (estimate only)
        </div>
      </div>
    </div>
  );
};

export default CurrencyConverterTool;
