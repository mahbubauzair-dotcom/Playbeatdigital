import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Globe, Search, ShieldCheck } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { MarketplaceCard } from '../components/MarketplaceCard';
import { MarketplaceDetailModal } from '../components/MarketplaceDetailModal';
import { SeoSchema } from '../components/SeoSchema';
import { useCountry } from '../context/CountryContext';
import { OTT_PROVIDERS_SEED } from '../data/marketplaceSeed';
import { MarketplaceItem } from '../data/marketplaceTypes';
import { fetchMarketplaceCatalog } from '../lib/marketplaceService';

interface OttSubscriptionsPageProps {
  onNavigate: (href: string, e?: React.MouseEvent<HTMLAnchorElement>) => void;
}

const SUBSCRIPTION_SECTORS = [
  'All Subscriptions',
  'Video Streaming',
  'Music',
  'Entertainment',
  'Productivity',
  'Cloud Storage',
  'Creative Software',
  'Gaming Memberships',
];

const OTT_CATEGORY_FILTERS = [
  'All',
  'Movies',
  'Web Series',
  'Live Sports',
  'Kids & Family',
  'Anime',
  'Arabic Content',
  'South Asian Content',
  'Bangla Content',
  'Turkish Dramas',
];

export const OttSubscriptionsPage: React.FC<OttSubscriptionsPageProps> = ({ onNavigate }) => {
  const { country, countryCode, setCountryCode, allCountries, globalCountry } = useCountry();
  const [items, setItems] = useState<MarketplaceItem[]>(OTT_PROVIDERS_SEED);
  const [selectedSector, setSelectedSector] = useState('All Subscriptions');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlySelectedCountry, setOnlySelectedCountry] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchMarketplaceCatalog('ott_provider').then((res) => {
      if (!mounted) return;
      setItems(res.items);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredItems = items.filter((item) => {
    if (onlySelectedCountry && !item.countryOffers[countryCode]?.isAvailable) {
      return false;
    }
    const matchesGenre =
      selectedGenre === 'All' ||
      item.filterTags.includes(selectedGenre) ||
      item.categories.includes(selectedGenre);
    if (!matchesGenre) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.shortDescription.toLowerCase().includes(q) ||
      item.filterTags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (a.isSponsored !== b.isSponsored) return a.isSponsored ? -1 : 1;
    return a.displayOrder - b.displayOrder;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <SeoSchema
        title="Official OTT Subscription Discovery – Netflix, OSN+, STARZPLAY, Chorki & More"
        description="Discover official OTT streaming platforms across Bangladesh, Pakistan, UAE, Qatar, and Saudi Arabia. Verified country-by-country discovery with zero unauthorized streams."
        canonicalPath="/ott-subscriptions/"
        breadcrumbs={[{ label: 'OTT Subscriptions', href: '/ott-subscriptions/' }]}
      />

      <Breadcrumbs
        items={[{ label: 'OTT Subscriptions', href: '/ott-subscriptions/' }]}
        onNavigate={onNavigate}
      />

      {/* Hero Split */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl bg-slate-950 text-white border border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-xl"
      >
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
          <div className="text-xs font-semibold text-amber-300">
            Official Digital Subscriptions &amp; OTT · {globalCountry.flag} {globalCountry.name} ({globalCountry.currencyCode})
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight text-balance">
            Compare official streaming and digital subscriptions worldwide.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
            Every link directs you to an official streaming provider. We never host, mirror, or stream copyrighted content, and we never sell shared or unauthorized accounts.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-2">
            {allCountries.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => setCountryCode(c.code)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  c.code === countryCode
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <span aria-hidden="true">{c.flag}</span>
                <span>{c.shortName}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px]">
          <img
            src="/assets/marketplace/ott-cinema-showcase.jpg"
            alt="Minimalist obsidian home cinema screen with warm amber and indigo light waves"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </motion.section>

      {/* Filter Bar */}
      <section className="space-y-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search streaming services (Netflix, Chorki, OSN+, STARZPLAY)..."
                aria-label="Search OTT streaming platforms"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlySelectedCountry}
                  onChange={(e) => setOnlySelectedCountry(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                />
                <span>Only listed in {country.shortName}</span>
              </label>
              <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                {sortedItems.length} provider{sortedItems.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          {/* Broad Digital Subscription Categories */}
          <div className="flex flex-wrap gap-1.5 pb-3 border-b border-slate-100 dark:border-slate-800" role="tablist" aria-label="Filter by subscription category">
            {SUBSCRIPTION_SECTORS.map((sector) => (
              <button
                key={sector}
                type="button"
                role="tab"
                aria-selected={selectedSector === sector}
                onClick={() => setSelectedSector(sector)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSector === sector
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {sector}
              </button>
            ))}
          </div>

          {selectedSector === 'Gaming Memberships' && (
            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-900 p-3.5 flex items-center justify-between gap-3 text-xs">
              <span className="text-slate-700 dark:text-slate-200">
                Looking for Xbox Game Pass, PlayStation Plus, or Nintendo Switch Online?
              </span>
              <a
                href="/gaming/subscriptions/"
                onClick={(e) => onNavigate('/gaming/subscriptions/', e)}
                className="font-semibold text-indigo-600 dark:text-indigo-300 hover:underline whitespace-nowrap"
              >
                Open Gaming Subscriptions &rarr;
              </a>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter OTT platforms by content category">
            {OTT_CATEGORY_FILTERS.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() => setSelectedGenre(genre)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedGenre === genre
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        {/* Provider Cards */}
        {sortedItems.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              No providers matched &ldquo;{selectedGenre}&rdquo; in {country.name}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Try showing providers across all markets or selecting a different content category.
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedGenre('All');
                  setSearchQuery('');
                  setOnlySelectedCountry(false);
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
              >
                Show All 5 Markets
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedItems.map((item, idx) => (
              <MarketplaceCard
                key={item.id}
                item={item}
                countryCode={countryCode}
                index={idx}
                onLearnMore={setSelectedItem}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </section>

      {/* Regional Note */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>{country.flag} {country.name} Billing &amp; Licensing Note</span>
          </div>
          <p>{country.marketNotes}</p>
          <a
            href={`/${country.slug}/`}
            onClick={(e) => onNavigate(`/${country.slug}/`, e)}
            className="inline-flex items-center gap-1 pt-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            <span>Open {country.name} full guide</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Subscription &amp; Trademark Policy</span>
          </div>
          <p>
            JioHotstar availability through STARZPLAY MENA applies only in officially supported MENA territories — verify directly on starzplay.com before paying. No VPN bypass advice or unauthorized account sharing is offered.
          </p>
          <a
            href="/subscription-disclaimer/"
            onClick={(e) => onNavigate('/subscription-disclaimer/', e)}
            className="inline-flex items-center gap-1 pt-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            <span>Read Subscription Disclaimer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      <MarketplaceDetailModal
        item={selectedItem}
        countryCode={countryCode}
        onClose={() => setSelectedItem(null)}
        onNavigate={onNavigate}
      />
    </div>
  );
};
