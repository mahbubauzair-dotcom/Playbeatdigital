import React, { useMemo, useState } from 'react';

interface DiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
}

function computeLineDiff(leftText: string, rightText: string): DiffLine[] {
  const a = leftText.split('\n');
  const b = rightText.split('\n');
  const m = a.length;
  const n = b.length;

  // Guard against extreme matrix sizes on huge pastes
  if (m * n > 250000) {
    const fallback: DiffLine[] = [];
    const maxLen = Math.max(m, n);
    for (let i = 0; i < maxLen; i++) {
      if (a[i] === b[i]) {
        if (a[i] !== undefined) fallback.push({ type: 'same', text: a[i] });
      } else {
        if (a[i] !== undefined) fallback.push({ type: 'removed', text: a[i] });
        if (b[i] !== undefined) fallback.push({ type: 'added', text: b[i] });
      }
    }
    return fallback;
  }

  const dp: Uint32Array[] = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      result.push({ type: 'same', text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: 'removed', text: a[i] });
      i++;
    } else {
      result.push({ type: 'added', text: b[j] });
      j++;
    }
  }
  while (i < m) {
    result.push({ type: 'removed', text: a[i++] });
  }
  while (j < n) {
    result.push({ type: 'added', text: b[j++] });
  }
  return result;
}

export const TextDiffTool: React.FC = () => {
  const [left, setLeft] = useState('PlayBeat Tools\nVersion 1.0\nFast browser utilities');
  const [right, setRight] = useState(
    'PlayBeat Digital\nVersion 2.0 Global\nFast browser utilities\nZero uploads required'
  );

  const diff = useMemo(() => computeLineDiff(left, right), [left, right]);
  const addedCount = diff.filter((d) => d.type === 'added').length;
  const removedCount = diff.filter((d) => d.type === 'removed').length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="diff-left"
            className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            Original Text
          </label>
          <textarea
            id="diff-left"
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            rows={7}
            spellCheck={false}
            className="w-full p-3 text-xs font-mono leading-relaxed rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="diff-right"
            className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            Modified Text
          </label>
          <textarea
            id="diff-right"
            value={right}
            onChange={(e) => setRight(e.target.value)}
            rows={7}
            spellCheck={false}
            className="w-full p-3 text-xs font-mono leading-relaxed rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950">
        <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
          <span>Comparison Result</span>
          <span className="font-mono tabular-nums space-x-3">
            <span className="text-emerald-600 dark:text-emerald-400">+{addedCount} added</span>
            <span className="text-rose-600 dark:text-rose-400">-{removedCount} removed</span>
          </span>
        </div>
        <div className="p-3 font-mono text-xs leading-relaxed overflow-x-auto max-h-80 overflow-y-auto space-y-0.5">
          {diff.map((line, idx) => (
            <div
              key={idx}
              className={`px-2 py-0.5 rounded whitespace-pre-wrap break-words ${
                line.type === 'added'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                  : line.type === 'removed'
                    ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 line-through'
                    : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="inline-block w-4 select-none opacity-60">
                {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
              </span>
              {line.text || ' '}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TextDiffTool;
