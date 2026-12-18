import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  Gamepad2,
  Globe,
  Info,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoSchema } from '../components/SeoSchema';
import { useCountry } from '../context/CountryContext';
import {
  GAMING_CATALOG,
  GAMING_CATEGORIES,
  GAMING_TRENDING_LIST,
  getGamingItemsForCategory,
} from '../data/gamingCatalog';
import type {
  GamingCatalogItem,
  GamingCategorySlug,
  GamingPlatform,
} from '../data/gamingTypes';

interface GamingPageProps {
  slug: GamingCategorySlug;
  onNavigate: (href: string, e?: React.MouseEvent<HTMLAnchorElement>) => void;
}

const PLATFORM_FILTERS: ('All' | GamingPlatform)[] = [
  'All',
  'PC',
  'PlayStation',
  'Xbox',
  'Nintendo',
  'Android',
  'iOS',
];

const METRIC_LABELS: Record<string, string> = {
  editorial_curated: 'Editorial Pick',
  trending: 'Trending',
  most_played: 'Most Played',
  most_downloaded: 'Most Downloaded',
  best_selling: 'Best Selling',
  highest_revenue: 'Highest Revenue',
};

const TRENDING_PLATFORMS: GamingPlatform[] = [
  'PC',
  'PlayStation',
  'Xbox',
  'Nintendo',
  'Android',
  'iOS',
];

export const GamingPage: React.FC<GamingPageProps> = ({ slug, onNavigate }) => {
  const { globalCountry, fxSnapshot, formatEstimateFromUsd } = useCountry();
  const category =
    GAMING_CATEGORIES.find((c) => c.slug === slug) || GAMING_CATEGORIES[0];

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<'All' | GamingPlatform>('All');
  const [trendingPlatform, setTrendingPlatform] = useState<GamingPlatform>('PC');

  // Interactive Top-Up Selector state
  const topUpItems = useMemo(
    () => GAMING_CATALOG.filter((i) => i.section === 'topup' && i.topUpDenominations?.length),
    []
  );
  const [selectedTopUpId, setSelectedTopUpId] = useState<string>(topUpItems[0]?.id || '');
  const selectedTopUp =
    topUpItems.find((i) => i.id === selectedTopUpId) || topUpItems[0] || null;
  const [selectedDenomId, setSelectedDenomId] = useState<string>(
    selectedTopUp?.topUpDenominations?.[0]?.id || ''
  );
  const selectedDenom =
    selectedTopUp?.topUpDenominations?.find((d) => d.id === selectedDenomId) ||
    selectedTopUp?.topUpDenominations?.[0] ||
    null;
  const [selectedServer, setSelectedServer] = useState<string>(
    selectedDenom?.serverOptions?.[0] || ''
  );

  const handleSelectTopUp = (item: GamingCatalogItem) => {
    setSelectedTopUpId(item.id);
    const firstDenom = item.topUpDenominations?.[0];
    setSelectedDenomId(firstDenom?.id || '');
    setSelectedServer(firstDenom?.serverOptions?.[0] || '');
  };

  const handleSelectDenom = (denomId: string) => {
    setSelectedDenomId(denomId);
    const d = selectedTopUp?.topUpDenominations?.find((x) => x.id === denomId);
    setSelectedServer(d?.serverOptions?.[0] || '');
  };

  const baseItems = useMemo(() => getGamingItemsForCategory(slug), [slug]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseItems.filter((item) => {
      if (selectedPlatform !== 'All' && !item.platforms.includes(selectedPlatform)) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.publisher.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)) ||
        item.platforms.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [baseItems, selectedPlatform, searchQuery]);

  const trendingForPlatform = useMemo(() => {
    return GAMING_TRENDING_LIST.filter((e) => e.platform === trendingPlatform)
      .sort((a, b) => a.rank - b.rank)
      .map((entry) => ({
        entry,
        item: GAMING_CATALOG.find((i) => i.id === entry.itemId),
      }))
      .filter((x): x is { entry: typeof x.entry; item: GamingCatalogItem } => Boolean(x.item));
  }, [trendingPlatform]);

  const showTopUpSelector = slug === 'gaming' || slug === 'game-topups' || slug === 'mobile-games';
  const showGiftCardNotice = slug === 'gift-cards' || slug === 'gaming';

  const breadcrumbs =
    slug === 'gaming'
      ? [{ label: 'Gaming Hub', href: '/gaming/' }]
      : [
          { label: 'Gaming Hub', href: '/gaming/' },
          { label: category.label, href: category.path },
        ];

  return (
    <div className="bg-[#090D16] text-slate-100 min-h-screen -mt-1 pt-6 pb-16">
      <SeoSchema
        title={`${category.title} | PlayBeat Digital`}
        description={category.description}
        canonicalPath={category.path}
        breadcrumbs={breadcrumbs}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Breadcrumb row styled for dark canvas */}
        <div className="text-slate-400 [&_a]:text-slate-300 [&_a:hover]:text-cyan-300 [&_span]:text-slate-400">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />
        </div>

        {/* Sub-navigation across all 11 Gaming Routes */}
        <nav
          aria-label="Gaming categories"
          className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800/80 scrollbar-none"
        >
          {GAMING_CATEGORIES.map((cat) => {
            const active = cat.slug === slug;
            return (
              <a
                key={cat.slug}
                href={cat.path}
                onClick={(e) => onNavigate(cat.path, e)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500/20 to-violet-500/25 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                }`}
              >
                {cat.label}
              </a>
            );
          })}
        </nav>

        {/* Cinematic Hero Banner */}
        <motion.section
          key={category.slug}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-3xl overflow-hidden border border-slate-800/90 bg-[#0F1629] grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-2xl shadow-cyan-950/20"
        >
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4 relative z-10">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-cyan-300">
              <Gamepad2 className="w-4 h-4" aria-hidden="true" />
              <span>PlayBeat Gaming</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span>
                {globalCountry.flag} {globalCountry.name} ({globalCountry.currencyCode})
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-white leading-[1.12] text-balance">
              {category.title.split(' – ')[0]}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {category.description} Official store discovery and region compatibility checks worldwide — zero unauthorized keys, zero fake ratings, zero fabricated inventory.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="#gaming-catalog"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 transition-colors"
              >
                <span>Browse {filteredItems.length} Listings</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="/gaming/game-topups/"
                onClick={(e) => onNavigate('/gaming/game-topups/', e)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-violet-300" aria-hidden="true" />
                <span>Top-Up Compatibility</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[320px] bg-slate-900">
            <img
              src={category.heroImage}
              alt={category.heroAlt}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0F1629] via-[#0F1629]/30 to-transparent lg:block hidden" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1629]/80 via-transparent to-transparent" />
          </div>
        </motion.section>

        {/* Interactive Game Top-Up Selector (No Fake Inventory / Checkout) */}
        {showTopUpSelector && selectedTopUp && (
          <section className="rounded-3xl border border-cyan-500/25 bg-[#0F1629] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-cyan-300">
                  Interactive Compatibility Helper
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white">
                  Game Top-Up Region &amp; Denomination Selector
                </h2>
              </div>
              <p className="text-xs text-slate-400 max-w-md">
                Check required server region and pack options before redirecting to the official publisher or authorized recharge portal.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Step 1: Game */}
              <div className="lg:col-span-4 space-y-2.5">
                <div className="text-xs font-semibold text-slate-300">1. Choose Game</div>
                <div className="space-y-2">
                  {topUpItems.map((item) => {
                    const active = item.id === selectedTopUp.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectTopUp(item)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'bg-cyan-500/15 border-cyan-400/60 text-white'
                            : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <div className="text-sm font-semibold">{item.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{item.publisher}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Denomination */}
              <div className="lg:col-span-4 space-y-2.5">
                <div className="text-xs font-semibold text-slate-300">2. Choose Pack</div>
                <div className="grid grid-cols-2 gap-2">
                  {selectedTopUp.topUpDenominations?.map((denom) => {
                    const active = denom.id === selectedDenom?.id;
                    return (
                      <button
                        key={denom.id}
                        type="button"
                        onClick={() => handleSelectDenom(denom.id)}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-violet-500/20 border-violet-400/60 text-white'
                            : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <div className="text-xs font-bold">{denom.amountUnits}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{denom.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Region / Server & Official Redirect */}
              <div className="lg:col-span-4 rounded-2xl bg-slate-900/90 border border-slate-800 p-4 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-300">
                    3. Match Account Server / Region
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDenom?.serverOptions.map((srv) => (
                      <button
                        key={srv}
                        type="button"
                        onClick={() => setSelectedServer(srv)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          selectedServer === srv
                            ? 'bg-cyan-400 text-slate-950 font-semibold'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {srv}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-start gap-2 text-xs text-amber-200/90 bg-amber-500/10 border border-amber-400/20 rounded-xl p-3 leading-relaxed">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" aria-hidden="true" />
                    <span>{selectedTopUp.regionNotice}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="text-[11px] text-slate-400">
                    Selection: <strong className="text-slate-200">{selectedDenom?.amountUnits}</strong> · Server:{' '}
                    <strong className="text-slate-200">{selectedServer || 'Verify'}</strong>
                  </div>
                  <a
                    href={selectedTopUp.officialStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors"
                  >
                    <span>Open Official Store Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Filter & Catalog Grid */}
        <section id="gaming-catalog" className="space-y-6">
          <div className="rounded-2xl bg-[#0F1629] border border-slate-800 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
              <div className="relative flex-1 max-w-xl">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search games, publishers, top-ups, gift cards, or accessories..."
                  aria-label="Search gaming catalog"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-700 bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
              <div className="text-xs text-slate-400 tabular-nums whitespace-nowrap">
                Showing {filteredItems.length} of {baseItems.length} listings
              </div>
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter gaming catalog by platform"
            >
              {PLATFORM_FILTERS.map((platform) => {
                const active = selectedPlatform === platform;
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => setSelectedPlatform(platform)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {platform}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="p-10 rounded-2xl bg-[#0F1629] border border-slate-800 text-center space-y-3">
              <h2 className="text-base font-bold text-white">
                No listings matched your current filter
              </h2>
              <p className="text-xs text-slate-400">
                Try switching back to All platforms or clearing the search box.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedPlatform('All');
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => {
                const isExternal = item.officialStoreUrl.startsWith('http');
                const priceInfo =
                  item.referenceUsdPrice !== null
                    ? formatEstimateFromUsd(item.referenceUsdPrice)
                    : null;

                return (
                  <article
                    key={item.id}
                    className="group rounded-2xl bg-[#0F1629] border border-slate-800 hover:border-cyan-500/50 transition-colors overflow-hidden flex flex-col"
                  >
                    <div className="relative h-44 bg-slate-900 overflow-hidden">
                      <img
                        src={item.artworkImage}
                        alt={item.artworkAlt}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        className={`absolute inset-0 bg-gradient-to-tr ${item.accentGradient} mix-blend-screen opacity-60`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F1629] via-[#0F1629]/20 to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-[11px] font-medium text-cyan-200">
                        <span className="truncate">{item.platforms.slice(0, 3).join(' · ')}</span>
                        {item.availabilityStatus === 'upcoming_announced' && (
                          <span className="text-violet-200 shrink-0">Upcoming</span>
                        )}
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col space-y-3">
                      <div>
                        <div className="text-[11px] text-slate-400">
                          {item.publisher}
                          {item.isSponsored && (
                            <span className="ml-2 text-amber-300 font-medium">Sponsored</span>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-white mt-0.5 leading-snug">
                          {item.title}
                        </h3>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed flex-1">
                        {item.shortDescription}
                      </p>

                      {item.giftCardRegions && item.giftCardRegions.length > 0 && (
                        <div className="text-[11px] text-slate-400 bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                          <span className="font-semibold text-slate-200">Regions: </span>
                          {item.giftCardRegions.slice(0, 4).join(', ')}
                          {item.giftCardRegions.length > 4 ? '…' : ''}
                        </div>
                      )}

                      <div className="text-[11px] text-slate-400 flex items-start gap-1.5 leading-relaxed">
                        <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item.regionNotice}</span>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          {priceInfo ? (
                            <>
                              <div className="text-sm font-bold text-cyan-300 tabular-nums">
                                {priceInfo.formatted}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                {priceInfo.label}
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="text-xs font-semibold text-slate-200 truncate">
                                {item.priceSourceLabel}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                Verified {item.lastVerifiedDate}
                              </div>
                            </>
                          )}
                        </div>

                        {isExternal ? (
                          <a
                            href={item.affiliateUrl || item.officialStoreUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors shrink-0"
                          >
                            <span>Official Store</span>
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        ) : (
                          <a
                            href={item.officialStoreUrl}
                            onClick={(e) => onNavigate(item.officialStoreUrl, e)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors shrink-0"
                          >
                            <span>Category</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Gift Card Regional Compatibility Warning */}
        {showGiftCardNotice && (
          <section className="rounded-2xl border border-amber-500/25 bg-amber-950/20 p-5 sm:p-6 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-xs text-slate-300 leading-relaxed">
              <h2 className="text-sm font-bold text-amber-200">
                Always Check Gift Card Country &amp; Currency Before Redeeming
              </h2>
              <p>
                Digital wallet codes from Steam, PlayStation, Xbox, and Nintendo are region-locked to the issuing currency or account country. PlayBeat Digital never encourages VPN bypasses or unauthorized region switching. Verify your account region matches the retailer listing before purchasing.
              </p>
            </div>
          </section>
        )}

        {/* Dynamic Global Trending by Platform (Honest Metric & Source Labels) */}
        <section className="rounded-3xl border border-slate-800 bg-[#0F1629] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Curated Global Discovery</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                Featured Picks by Platform
              </h2>
            </div>
            <div className="text-xs text-slate-400">
              Clearly labeled editorial picks — live chart feeds appear here once API keys are configured.
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter curated picks by platform"
            className="flex flex-wrap gap-1.5"
          >
            {TRENDING_PLATFORMS.map((plat) => (
              <button
                key={plat}
                type="button"
                role="tab"
                aria-selected={trendingPlatform === plat}
                onClick={() => setTrendingPlatform(plat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  trendingPlatform === plat
                    ? 'bg-violet-500 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {plat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {trendingForPlatform.map(({ entry, item }) => (
              <div
                key={`${entry.platform}-${entry.rank}-${entry.itemId}`}
                className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="text-lg font-extrabold text-cyan-400 font-mono tabular-nums w-6 text-center shrink-0">
                    {entry.rank}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate">{item.title}</div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {METRIC_LABELS[entry.metricType] || entry.metricType} · {entry.sourceLabel} ·{' '}
                      {entry.regionScope} · Updated {entry.lastUpdated}
                    </div>
                  </div>
                </div>
                <a
                  href={item.officialStoreUrl}
                  target={item.officialStoreUrl.startsWith('http') ? '_blank' : undefined}
                  rel={item.officialStoreUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap shrink-0"
                >
                  Open &rarr;
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Honest Global Currency & Transparency Footer Strip */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-300">
          <div className="rounded-2xl bg-[#0F1629] border border-slate-800 p-5 flex items-start gap-3">
            <Globe className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <div className="font-semibold text-white">
                Global Currency Engine ({globalCountry.flag} {globalCountry.currencyCode})
              </div>
              <p className="text-slate-400 leading-relaxed">
                Converted figures are display-only estimates using{' '}
                {fxSnapshot.source === 'live-cached' ? 'cached live FX rates' : 'a reference FX snapshot'}{' '}
                ({fxSnapshot.lastUpdated.slice(0, 10)}). Actual store prices depend on regional billing and taxes.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0F1629] border border-slate-800 p-5 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Zero Fake Discounts or Unauthorized Keys</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                PlayBeat Digital does not fabricate CD-key stock, sales counters, fake ratings, or charity totals. Future partner links are disclosed on our{' '}
                <a
                  href="/affiliate-disclosure/"
                  onClick={(e) => onNavigate('/affiliate-disclosure/', e)}
                  className="text-cyan-300 underline"
                >
                  Affiliate Disclosure
                </a>
                .
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
