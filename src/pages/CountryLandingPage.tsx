import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Globe, Lock } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { MarketplaceCard } from '../components/MarketplaceCard';
import { MarketplaceDetailModal } from '../components/MarketplaceDetailModal';
import { SeoSchema } from '../components/SeoSchema';
import { ToolCard } from '../components/ToolCard';
import { useCountry } from '../context/CountryContext';
import { MarketCountry } from '../data/countries';
import { AI_TOOLS_SEED, OTT_PROVIDERS_SEED } from '../data/marketplaceSeed';
import { MarketplaceItem } from '../data/marketplaceTypes';
import { TOOLS_REGISTRY } from '../data/toolsRegistry';
import { fetchMarketplaceCatalog } from '../lib/marketplaceService';

interface CountryLandingPageProps {
  market: MarketCountry;
  onNavigate: (href: string, e?: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const CountryLandingPage: React.FC<CountryLandingPageProps> = ({
  market,
  onNavigate,
}) => {
  const { setCountryCode, allCountries } = useCountry();
  const [ottItems, setOttItems] = useState<MarketplaceItem[]>(OTT_PROVIDERS_SEED);
  const [aiItems, setAiItems] = useState<MarketplaceItem[]>(AI_TOOLS_SEED);
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);

  useEffect(() => {
    setCountryCode(market.code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [market.code]);

  useEffect(() => {
    let mounted = true;
    fetchMarketplaceCatalog('ott_provider').then((res) => {
      if (mounted) setOttItems(res.items);
    });
    fetchMarketplaceCatalog('ai_tool').then((res) => {
      if (mounted) setAiItems(res.items);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const localOtt = ottItems.filter((i) => i.countryOffers[market.code]?.isAvailable);
  const featuredAi = aiItems.filter((i) => i.isEditorialPick).slice(0, 6);
  const popularTools = TOOLS_REGISTRY.slice(0, 6);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      <SeoSchema
        title={market.seoTitle}
        description={market.seoDescription}
        canonicalPath={`/${market.slug}/`}
        breadcrumbs={[{ label: market.name, href: `/${market.slug}/` }]}
      />

      <Breadcrumbs
        items={[{ label: `${market.flag} ${market.name}`, href: `/${market.slug}/` }]}
        onNavigate={onNavigate}
      />

      {/* Country Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl bg-slate-950 text-white border border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-xl"
      >
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
          <div className="text-xs font-semibold text-indigo-300">
            {market.flag} {market.name} ({market.nativeName}) · {market.region} · Currency: {market.currencyCode} ({market.currencySymbol})
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-balance">
            PlayBeat Digital {market.name}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
            {market.heroSummary}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href="/ott-subscriptions/"
              onClick={(e) => onNavigate('/ott-subscriptions/', e)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
            >
              <span>Browse {localOtt.length} OTT Services</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/ai-tools/"
              onClick={(e) => onNavigate('/ai-tools/', e)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-white/10 hover:bg-white/20 transition-colors"
            >
              <span>AI Tools Directory</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px]">
          <img
            src="/assets/marketplace/hero-ecosystem.jpg"
            alt={`PlayBeat Digital ${market.name} frosted glass showcase`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </motion.section>

      {/* Local Market Notes & Use Cases */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Billing &amp; Availability Notes</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {market.marketNotes}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Common Workflows</span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 list-disc list-inside">
            {market.popularUseCases.map((uc) => (
              <li key={uc}>{uc}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>{market.currencyCode} Payment Readiness</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {market.paymentReadinessNote}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-500">
            Target gateways: {market.recommendedGateways.join(' · ')}
          </p>
        </div>
      </section>

      {/* Local OTT Providers */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              Official OTT Services Listed for {market.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Always verify current {market.currencyCode} subscription rates directly on the provider website.
            </p>
          </div>
          <a
            href="/ott-subscriptions/"
            onClick={(e) => onNavigate('/ott-subscriptions/', e)}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
          >
            All OTT &rarr;
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {localOtt.map((item, idx) => (
            <MarketplaceCard
              key={item.id}
              item={item}
              countryCode={market.code}
              index={idx}
              onLearnMore={setSelectedItem}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </section>

      {/* Featured AI Tools */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              Editorial AI Tools Selection
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Editorial picks — not independent country-wide popularity rankings.
            </p>
          </div>
          <a
            href="/ai-tools/"
            onClick={(e) => onNavigate('/ai-tools/', e)}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
          >
            View all {aiItems.length} AI tools &rarr;
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredAi.map((item, idx) => (
            <MarketplaceCard
              key={item.id}
              item={item}
              countryCode={market.code}
              index={idx}
              onLearnMore={setSelectedItem}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </section>

      {/* Free Browser Tools */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              Free Browser Utilities (100% Private)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Process photos, PDFs, dates, and text locally with zero file uploads.
            </p>
          </div>
          <a
            href="/#tools-directory"
            onClick={(e) => onNavigate('/#tools-directory', e)}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
          >
            All 10 free tools &rarr;
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {popularTools.map((tool, idx) => (
            <ToolCard key={tool.slug} tool={tool} index={idx} onNavigate={onNavigate} />
          ))}
        </div>
      </section>

      {/* Switch Country Links */}
      <section className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3 text-xs">
        <span className="font-semibold text-slate-600 dark:text-slate-400">Explore other markets:</span>
        {allCountries.map((c) => (
          <a
            key={c.code}
            href={`/${c.slug}/`}
            onClick={(e) => onNavigate(`/${c.slug}/`, e)}
            className={`px-3 py-1.5 rounded-lg border transition-colors ${
              c.code === market.code
                ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
            }`}
          >
            {c.flag} {c.name} ({c.currencyCode})
          </a>
        ))}
      </section>

      <MarketplaceDetailModal
        item={selectedItem}
        countryCode={market.code}
        onClose={() => setSelectedItem(null)}
        onNavigate={onNavigate}
      />
    </div>
  );
};
