import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Search, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { MarketplaceCard } from '../components/MarketplaceCard';
import { MarketplaceDetailModal } from '../components/MarketplaceDetailModal';
import { SeoSchema } from '../components/SeoSchema';
import { useCountry } from '../context/CountryContext';
import { AI_TOOLS_SEED } from '../data/marketplaceSeed';
import { MarketplaceItem } from '../data/marketplaceTypes';
import { fetchMarketplaceCatalog } from '../lib/marketplaceService';

interface AiToolsPageProps {
  onNavigate: (href: string, e?: React.MouseEvent<HTMLAnchorElement>) => void;
}

const AI_CATEGORY_TABS = [
  'All Categories',
  'AI Chatbots',
  'AI Research',
  'AI Image Generation',
  'AI Video',
  'AI Voice',
  'AI Coding',
  'AI Design',
  'AI Business',
  'AI Productivity',
];

const AI_FILTER_TAGS = [
  'All',
  'Free Tools',
  'Paid Tools',
  'AI Writing',
  'AI Image',
  'AI Video',
  'AI Voice',
  'Research',
  'Productivity',
  'Coding',
];

export const AiToolsPage: React.FC<AiToolsPageProps> = ({ onNavigate }) => {
  const { globalCountry, countryCode } = useCountry();
  const [items, setItems] = useState<MarketplaceItem[]>(AI_TOOLS_SEED);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedTag, setSelectedTag] = useState('All');
  const [compareMode, setCompareMode] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);
  const [dataSourceNote, setDataSourceNote] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchMarketplaceCatalog('ai_tool').then((res) => {
      if (!mounted) return;
      setItems(res.items);
      if (res.source === 'seed') setDataSourceNote(res.note || null);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All Categories' ||
      item.primaryCategory === selectedCategory ||
      item.categories.includes(selectedCategory);
    if (!matchesCategory) return false;

    const matchesTag =
      selectedTag === 'All' || item.filterTags.includes(selectedTag);
    if (!matchesTag) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.shortDescription.toLowerCase().includes(q) ||
      item.primaryCategory.toLowerCase().includes(q) ||
      item.filterTags.some((t) => t.toLowerCase().includes(q))
    );
  });

  // Sort: sponsored placements first (clearly labeled), then display order
  const sortedItems = [...filteredItems].sort((a, b) => {
    if (a.isSponsored !== b.isSponsored) return a.isSponsored ? -1 : 1;
    return a.displayOrder - b.displayOrder;
  });

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setSelectedTag('All');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <SeoSchema
        title="AI Tools Directory – Chatbots, Coding, Design, Image, Video & Voice | PlayBeat Digital"
        description="Explore official AI chatbots, research assistants, coding agents, image, video, voice, design, and business productivity tools worldwide."
        canonicalPath="/ai-tools/"
        breadcrumbs={[{ label: 'AI Tools', href: '/ai-tools/' }]}
      />

      <Breadcrumbs items={[{ label: 'AI Tools', href: '/ai-tools/' }]} onNavigate={onNavigate} />

      {/* Hero Split */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm"
      >
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
          <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            AI Tools Directory · {globalCountry.flag} {globalCountry.name} ({globalCountry.currencyCode})
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight text-balance">
            Discover official AI tools for writing, research, image, video, and voice.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            Curated editorial directory linking directly to official AI providers. We do not publish unverified popularity rankings or fake pricing — always verify plan quotas and local billing directly on the provider website.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href="#ai-catalog"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
            >
              <span>Browse {items.length} AI Tools</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => setCompareMode((p) => !p)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{compareMode ? 'Card Grid View' : 'Compare Table View'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-slate-100 dark:bg-slate-800">
          <img
            src="/assets/marketplace/ai-tools-showcase.jpg"
            alt="Architectural frosted glass and anodized aluminum prisms representing AI tools"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </motion.section>

      {/* Filters & Search */}
      <section id="ai-catalog" className="space-y-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="relative flex-1 max-w-xl">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search AI tools (e.g., ChatGPT, Gemini, Claude, Runway, ElevenLabs)..."
                aria-label="Search AI tools"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
              Showing {sortedItems.length} of {items.length} tools
            </div>
          </div>

          {/* Primary Category Tabs */}
          <div
            role="tablist"
            aria-label="Filter AI tools by category"
            className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl"
          >
            {AI_CATEGORY_TABS.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Secondary Capability Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter AI tools by capability">
            {AI_FILTER_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  selectedTag === tag
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Comparison Table or 3D Card Grid */}
        {sortedItems.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              No AI tools matched your active filters
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Try clearing your search or switching back to All Categories.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : compareMode ? (
          <div className="overflow-x-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-4 font-semibold">Tool</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Free Tier</th>
                  <th className="py-3 px-4 font-semibold">Capabilities</th>
                  <th className="py-3 px-4 font-semibold">Reviewed</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sortedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {item.name}
                      {item.isSponsored && (
                        <span className="ml-2 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                          Sponsored
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.primaryCategory}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.hasFreeTier === true
                        ? 'Yes (verify limits)'
                        : item.hasFreeTier === false
                          ? 'Paid only'
                          : 'Check provider'}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                      {item.filterTags.slice(0, 4).join(' · ')}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {item.lastVerifiedDate}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                      >
                        Details &rarr;
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

      {/* Editorial Transparency Notice */}
      <section className="rounded-2xl bg-slate-100/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
        <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-900 dark:text-slate-100">
            Editorial Listings vs. Sponsored Placements
          </p>
          <p>
            Listings in this directory are editorial discovery entries and do not claim independent country-wide popularity rankings. Any future sponsored listing or verified affiliate link is explicitly labeled. Read our{' '}
            <a
              href="/affiliate-disclosure/"
              onClick={(e) => onNavigate('/affiliate-disclosure/', e)}
              className="text-indigo-600 dark:text-indigo-400 underline font-medium"
            >
              Affiliate Disclosure
            </a>
            .
          </p>
          {dataSourceNote && <p className="text-[11px] text-slate-500">{dataSourceNote}</p>}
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
