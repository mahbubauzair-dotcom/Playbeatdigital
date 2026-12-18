import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';

const SETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}<>?',
};

function generateSecurePassword(
  length: number,
  useUpper: boolean,
  useLower: boolean,
  useDigits: boolean,
  useSymbols: boolean
): { value: string; charsetSize: number } {
  let pool = '';
  const guaranteed: string[] = [];
  const activeSets: string[] = [];
  if (useUpper) activeSets.push(SETS.upper);
  if (useLower) activeSets.push(SETS.lower);
  if (useDigits) activeSets.push(SETS.digits);
  if (useSymbols) activeSets.push(SETS.symbols);

  if (activeSets.length === 0) activeSets.push(SETS.lower);
  for (const s of activeSets) pool += s;

  const randByte = (max: number) => {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % max;
  };

  for (const s of activeSets) {
    guaranteed.push(s[randByte(s.length)]);
  }

  const chars: string[] = [...guaranteed];
  while (chars.length < length) {
    chars.push(pool[randByte(pool.length)]);
  }

  // Fisher-Yates shuffle using Web Crypto API
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randByte(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return { value: chars.slice(0, length).join(''), charsetSize: pool.length };
}

export const PasswordGeneratorTool: React.FC = () => {
  const [length, setLength] = useState(20);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState('');
  const [entropy, setEntropy] = useState(0);
  const [copied, setCopied] = useState(false);

  const regenerate = useCallback(() => {
    const res = generateSecurePassword(length, upper, lower, digits, symbols);
    setPassword(res.value);
    setEntropy(Math.round(length * Math.log2(res.charsetSize || 1)));
    setCopied(false);
  }, [length, upper, lower, digits, symbols]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const strengthLabel =
    entropy >= 90 ? 'Very Strong' : entropy >= 65 ? 'Strong' : entropy >= 45 ? 'Moderate' : 'Weak';
  const strengthColor =
    entropy >= 90
      ? 'text-emerald-600 dark:text-emerald-400'
      : entropy >= 65
        ? 'text-indigo-600 dark:text-indigo-400'
        : entropy >= 45
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-rose-600 dark:text-rose-400';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-950 text-white p-5 sm:p-6 space-y-4">
        <div className="font-mono text-lg sm:text-xl break-all select-all leading-relaxed">
          {password}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <div className="text-xs text-slate-300">
            Strength: <strong className={strengthColor}>{strengthLabel}</strong> ·{' '}
            <span className="font-mono tabular-nums">{entropy} bits</span> entropy
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={regenerate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Regenerate</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-5 space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span>Password Length</span>
            <span className="font-mono tabular-nums">{length} characters</span>
          </div>
          <input
            type="range"
            min={8}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            aria-label="Password length"
            className="w-full accent-indigo-600"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-medium text-slate-700 dark:text-slate-200">
          {[
            { label: 'Uppercase (A-Z)', checked: upper, set: setUpper },
            { label: 'Lowercase (a-z)', checked: lower, set: setLower },
            { label: 'Numbers (0-9)', checked: digits, set: setDigits },
            { label: 'Symbols (!@#...)', checked: symbols, set: setSymbols },
          ].map((opt) => (
            <label
              key={opt.label}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={(e) => opt.set(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Generated locally using your browser&apos;s cryptographic random generator (`crypto.getRandomValues`). Passwords are never saved or transmitted.
        </p>
      </div>
    </div>
  );
};

export default PasswordGeneratorTool;
