import React, { useEffect, useState } from 'react';
import { Gamepad2, Globe, RefreshCw, ShieldCheck, Wrench } from 'lucide-react';
import { GLOBAL_COUNTRIES, UNIQUE_CURRENCIES } from '../../data/globalCountries';
import { GAMING_CATALOG, GAMING_CATEGORIES, GAMING_TRENDING_LIST } from '../../data/gamingCatalog';
import { TOOLS_REGISTRY } from '../../data/toolsRegistry';
import { FALLBACK_FX_SNAPSHOT, FxRateSnapshot } from '../../lib/currencyEngine';

export const GamingGlobalTab: React.FC = () => {
  const [fx, setFx] = useState<FxRateSnapshot>(FALLBACK_FX_SNAPSHOT);
  const [loadingFx, setLoadingFx] = useState(false);

  const loadFxStatus = async () => {
    setLoadingFx(true);
    try {
      const res = await fetch('/api/marketplace/fx-rates');
      if (res.ok) {
        const data = (await res.json()) as FxRateSnapshot;
        if (data?.rates) setFx(data);
      }
    } catch {
      setFx(FALLBACK_FX_SNAPSHOT);
    } finally {
      setLoadingFx(false);
    }
  };

  useEffect(() => {
    loadFxStatus();
  }, []);

  const topUpCount = GAMING_CATALOG.filter((i) => i.section === 'topup').length;
  const giftCardCount = GAMING_CATALOG.filter((i) => i.section === 'gift_card').length;
  const gameCount = GAMING_CATALOG.filter((i) => i.section === 'game').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Gaming &amp; Global Markets
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Overview of the 196-country currency engine, gaming catalog routes, editorial lists, and all 20 browser tools.
          </p>
        </div>
        <button
          type="button"
          onClick={loadFxStatus}
          disabled={loadingFx}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-60 cursor-pointer self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingFx ? 'animate-spin' : ''}`} />
          <span>Refresh FX Status</span>
        </button>
      </div>

      {/* Summary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-indigo-500" />
            <span>Global Markets</span>
          </div>
          <div className="text-2xl font-extrabold tabular-nums">{GLOBAL_COUNTRIES.length}</div>
          <div className="text-[11px] text-slate-400">{UNIQUE_CURRENCIES.length} ISO currencies</div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Gamepad2 className="w-3.5 h-3.5 text-cyan-500" />
            <span>Gaming Catalog</span>
          </div>
          <div className="text-2xl font-extrabold tabular-nums">{GAMING_CATALOG.length}</div>
          <div className="text-[11px] text-slate-400">
            {gameCount} games · {topUpCount} top-ups · {giftCardCount} cards
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Wrench className="w-3.5 h-3.5 text-emerald-500" />
            <span>Browser Tools</span>
          </div>
          <div className="text-2xl font-extrabold tabular-nums">{TOOLS_REGISTRY.length}</div>
          <div className="text-[11px] text-slate-400">100% client-side, zero uploads</div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-violet-500" />
            <span>FX Rate Source</span>
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
            {fx.source === 'live-cached' ? 'Live Cached' : 'Reference Snapshot'}
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            {fx.lastUpdated.slice(0, 10)}
          </div>
        </div>
      </div>

      {/* Gaming Routes Table */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold">Gaming Routes ({GAMING_CATEGORIES.length})</h3>
          <span className="text-[11px] text-slate-400">
            {GAMING_TRENDING_LIST.length} editorial curated picks
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <th className="py-2.5 px-4 font-semibold">Route</th>
                <th className="py-2.5 px-4 font-semibold">Category</th>
                <th className="py-2.5 px-4 font-semibold">Listings</th>
                <th className="py-2.5 px-4 font-semibold">Monetization Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {GAMING_CATEGORIES.map((cat) => {
                const count =
                  cat.slug === 'gaming'
                    ? GAMING_CATALOG.length
                    : GAMING_CATALOG.filter((i) => i.categoryRoutes.includes(cat.slug)).length;
                return (
                  <tr key={cat.slug}>
                    <td className="py-2.5 px-4 font-mono text-indigo-600 dark:text-indigo-400">
                      {cat.path}
                    </td>
                    <td className="py-2.5 px-4 font-semibold">{cat.label}</td>
                    <td className="py-2.5 px-4 tabular-nums">{count}</td>
                    <td className="py-2.5 px-4 text-slate-500">
                      Official link / Affiliate pending
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compliance & Launch Checklist */}
      <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 p-4 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
        <div className="font-bold text-amber-900 dark:text-amber-300">
          Pending External Configuration for Live Monetization
        </div>
        <p>
          Global payments, authorized CD-key/top-up partner APIs, and affiliate retailer URLs remain disabled until commercial agreements and server-side secrets are configured in Supabase / environment variables. Apply migration <span className="font-mono">20261218120000_global_marketplace_expansion.sql</span> when ready to persist live database edits.
        </p>
      </div>
    </div>
  );
};
