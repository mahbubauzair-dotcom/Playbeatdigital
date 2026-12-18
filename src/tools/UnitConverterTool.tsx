import React, { useState } from 'react';

type UnitGroup = 'length' | 'weight' | 'temperature' | 'data' | 'area' | 'speed';

const LINEAR_UNITS: Record<Exclude<UnitGroup, 'temperature'>, { label: string; toBase: number }[]> = {
  length: [
    { label: 'Meters (m)', toBase: 1 },
    { label: 'Kilometers (km)', toBase: 1000 },
    { label: 'Centimeters (cm)', toBase: 0.01 },
    { label: 'Millimeters (mm)', toBase: 0.001 },
    { label: 'Inches (in)', toBase: 0.0254 },
    { label: 'Feet (ft)', toBase: 0.3048 },
    { label: 'Yards (yd)', toBase: 0.9144 },
    { label: 'Miles (mi)', toBase: 1609.344 },
  ],
  weight: [
    { label: 'Kilograms (kg)', toBase: 1 },
    { label: 'Grams (g)', toBase: 0.001 },
    { label: 'Metric Tons (t)', toBase: 1000 },
    { label: 'Pounds (lb)', toBase: 0.45359237 },
    { label: 'Ounces (oz)', toBase: 0.028349523125 },
  ],
  data: [
    { label: 'Bytes (B)', toBase: 1 },
    { label: 'Kilobytes (KB)', toBase: 1024 },
    { label: 'Megabytes (MB)', toBase: 1024 ** 2 },
    { label: 'Gigabytes (GB)', toBase: 1024 ** 3 },
    { label: 'Terabytes (TB)', toBase: 1024 ** 4 },
  ],
  area: [
    { label: 'Square Meters (m²)', toBase: 1 },
    { label: 'Square Feet (ft²)', toBase: 0.09290304 },
    { label: 'Acres (ac)', toBase: 4046.8564224 },
    { label: 'Hectares (ha)', toBase: 10000 },
    { label: 'Square Kilometers (km²)', toBase: 1e6 },
  ],
  speed: [
    { label: 'Meters/sec (m/s)', toBase: 1 },
    { label: 'km/hour (km/h)', toBase: 1 / 3.6 },
    { label: 'Miles/hour (mph)', toBase: 0.44704 },
    { label: 'Knots (kn)', toBase: 0.514444 },
  ],
};

const TEMP_UNITS = ['Celsius (°C)', 'Fahrenheit (°F)', 'Kelvin (K)'];

function convertTemp(value: number, from: string, to: string): number {
  let c = value;
  if (from.startsWith('Fahrenheit')) c = (value - 32) * (5 / 9);
  else if (from.startsWith('Kelvin')) c = value - 273.15;

  if (to.startsWith('Fahrenheit')) return c * (9 / 5) + 32;
  if (to.startsWith('Kelvin')) return c + 273.15;
  return c;
}

const GROUPS: { id: UnitGroup; label: string }[] = [
  { id: 'length', label: 'Length' },
  { id: 'weight', label: 'Weight' },
  { id: 'temperature', label: 'Temperature' },
  { id: 'data', label: 'Data Size' },
  { id: 'area', label: 'Area' },
  { id: 'speed', label: 'Speed' },
];

export const UnitConverterTool: React.FC = () => {
  const [group, setGroup] = useState<UnitGroup>('length');
  const [inputValue, setInputValue] = useState('1');
  const [fromIdx, setFromIdx] = useState(0);
  const [toIdx, setToIdx] = useState(1);

  const unitLabels =
    group === 'temperature' ? TEMP_UNITS : LINEAR_UNITS[group].map((u) => u.label);

  const safeFrom = fromIdx < unitLabels.length ? fromIdx : 0;
  const safeTo = toIdx < unitLabels.length ? toIdx : Math.min(1, unitLabels.length - 1);

  const numeric = Number(inputValue);
  let output = NaN;
  if (Number.isFinite(numeric)) {
    if (group === 'temperature') {
      output = convertTemp(numeric, unitLabels[safeFrom], unitLabels[safeTo]);
    } else {
      const units = LINEAR_UNITS[group];
      output = (numeric * units[safeFrom].toBase) / units[safeTo].toBase;
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Unit category">
        {GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={group === g.id}
            onClick={() => {
              setGroup(g.id);
              setFromIdx(0);
              setToIdx(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              group === g.id
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
            From
            <select
              value={safeFrom}
              onChange={(e) => setFromIdx(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            >
              {unitLabels.map((lbl, i) => (
                <option key={lbl} value={i}>
                  {lbl}
                </option>
              ))}
            </select>
          </label>
          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            aria-label="Value to convert"
            className="w-full px-3 py-2.5 text-lg font-mono font-bold tabular-nums rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 p-4 space-y-2.5">
          <label className="block text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            To
            <select
              value={safeTo}
              onChange={(e) => setToIdx(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            >
              {unitLabels.map((lbl, i) => (
                <option key={lbl} value={i}>
                  {lbl}
                </option>
              ))}
            </select>
          </label>
          <div className="w-full px-3 py-2.5 text-lg font-mono font-extrabold tabular-nums rounded-xl bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 min-h-[46px] flex items-center">
            {Number.isFinite(output)
              ? output.toLocaleString('en-US', { maximumFractionDigits: 6 })
              : '—'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnitConverterTool;
