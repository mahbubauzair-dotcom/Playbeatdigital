import React, { useState } from 'react';

export const PercentageCalculatorTool: React.FC = () => {
  // Mode 1: X% of Y
  const [p1, setP1] = useState('15');
  const [v1, setV1] = useState('200');

  // Mode 2: X is what % of Y
  const [p2, setP2] = useState('45');
  const [v2, setV2] = useState('180');

  // Mode 3: % change from X to Y
  const [from3, setFrom3] = useState('120');
  const [to3, setTo3] = useState('150');

  const res1 = ((Number(p1) || 0) / 100) * (Number(v1) || 0);
  const res2 = Number(v2) ? ((Number(p2) || 0) / Number(v2)) * 100 : null;
  const diff3 = (Number(to3) || 0) - (Number(from3) || 0);
  const res3 = Number(from3) ? (diff3 / Math.abs(Number(from3))) * 100 : null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-5 space-y-3">
        <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
          What is X% of Y?
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <span>What is</span>
          <input
            type="number"
            value={p1}
            onChange={(e) => setP1(e.target.value)}
            aria-label="Percentage value"
            className="w-24 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono tabular-nums"
          />
          <span>% of</span>
          <input
            type="number"
            value={v1}
            onChange={(e) => setV1(e.target.value)}
            aria-label="Base number"
            className="w-28 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono tabular-nums"
          />
          <span>=</span>
          <span className="px-3.5 py-2 rounded-lg bg-indigo-600 text-white font-bold font-mono tabular-nums">
            {Number.isFinite(res1) ? res1.toLocaleString('en-US', { maximumFractionDigits: 4 }) : '—'}
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-5 space-y-3">
        <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
          X is what percent of Y?
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <input
            type="number"
            value={p2}
            onChange={(e) => setP2(e.target.value)}
            aria-label="Part value"
            className="w-24 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono tabular-nums"
          />
          <span>is what % of</span>
          <input
            type="number"
            value={v2}
            onChange={(e) => setV2(e.target.value)}
            aria-label="Whole value"
            className="w-28 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono tabular-nums"
          />
          <span>=</span>
          <span className="px-3.5 py-2 rounded-lg bg-indigo-600 text-white font-bold font-mono tabular-nums">
            {res2 !== null ? `${res2.toLocaleString('en-US', { maximumFractionDigits: 4 })}%` : 'Cannot divide by 0'}
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-5 space-y-3">
        <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
          Percentage Increase or Decrease
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          <span>From</span>
          <input
            type="number"
            value={from3}
            onChange={(e) => setFrom3(e.target.value)}
            aria-label="Starting value"
            className="w-28 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono tabular-nums"
          />
          <span>to</span>
          <input
            type="number"
            value={to3}
            onChange={(e) => setTo3(e.target.value)}
            aria-label="Ending value"
            className="w-28 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono tabular-nums"
          />
          <span>=</span>
          <span className="px-3.5 py-2 rounded-lg bg-indigo-600 text-white font-bold font-mono tabular-nums">
            {res3 !== null
              ? `${res3 > 0 ? '+' : ''}${res3.toLocaleString('en-US', { maximumFractionDigits: 2 })}%`
              : 'Cannot divide by 0'}
          </span>
        </div>
        {res3 !== null && (
          <div className="text-xs text-slate-600 dark:text-slate-400">
            Difference: {diff3 > 0 ? '+' : ''}
            {diff3.toLocaleString('en-US', { maximumFractionDigits: 4 })} (
            {diff3 > 0 ? 'increase' : diff3 < 0 ? 'decrease' : 'no change'})
          </div>
        )}
      </div>
    </div>
  );
};

export default PercentageCalculatorTool;
