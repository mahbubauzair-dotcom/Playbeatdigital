import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Gamepad2,
  Globe,
  ShieldCheck,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { AdSlot } from '../components/AdSlot';
import { FAQ } from '../components/FAQ';
import { GlobalSearchBar } from '../components/GlobalSearchBar';
import { SeoSchema } from '../components/SeoSchema';
import { ThreeHeroScene } from '../components/ThreeHeroScene';
import { ToolCard } from '../components/ToolCard';
import { useCountry } from '../context/CountryContext';
import { GAMING_CATALOG, GAMING_CATEGORIES, GAMING_TRENDING_LIST } from '../data/gamingCatalog';
import { TOOLS_REGISTRY, ToolCategory } from '../data/toolsRegistry';

interface HomePageProps {
  onNavigate: (href: string, e?: React.MouseEvent<HTMLAnchorElement>) => void;
}

const TOOL_CATEGORIES: ('All' | ToolCategory)[] = [
  'All',
  'PDF Tools',
  'Image Tools',
  'Office & Business',
  'Utility Tools',
  'Developer Tools',
];

const GAMING_SPOTLIGHT_CARDS = [
  {
    href: '/gaming/pc-games/',
    title: 'PC Games',
    subtitle: 'Steam, Epic & Microsoft discovery',
    image: '/assets/gaming/pc-showcase.jpg',
    alt: 'Dark PC gaming battlestation with ultrawide monitor',
  },
  {
    href: '/gaming/playstation/',
    title: 'PlayStation & Xbox',
    subtitle: 'Console titles & store checks',
    image: '/assets/gaming/console-showcase.jpg',
    alt: 'Matte-black console controllers on obsidian pedestals',
  },
  {
    href: '/gaming/game-topups/',
    title: 'Mobile Top-Ups',
    subtitle: 'Diamonds, UC & Robux compatibility',
    image: '/assets/gaming/mobile-showcase.jpg',
    alt: 'Floating smartphone surrounded by glowing digital prism crystals',
  },
  {
    href: '/gaming/accessories/',
    title: 'Gaming Gear',
    subtitle: 'Headsets, keyboards, mice & displays',
    image: '/assets/gaming/accessories-showcase.jpg',
    alt: 'Dark flat-lay of gaming headset, mechanical keyboard, and mouse',
  },
];

const MARKETPLACE_PILLARS = [
  {
    href: '/ai-tools/',
    eyebrow: 'AI Tools Directory · 9 Categories',
    title: 'Chatbots, Coding, Image, Video & Voice',
    description:
      'Compare official AI assistants, research tools, creative studios, coding agents, and productivity platforms worldwide.',
    image: '/assets/marketplace/ai-tools-showcase.jpg',
    alt: 'Editorial showcase of AI productivity and creative studio tools',
    cta: 'Explore AI Tools',
  },
  {
    href: '/ott-subscriptions/',
    eyebrow: 'Digital Subscriptions & OTT · 7 Sectors',
    title: 'Video, Music, Cloud & Gaming Plans',
    description:
      'Discover official streaming services, creative software, cloud storage, and gaming memberships with country-aware licensing notes.',
    image: '/assets/marketplace/ott-cinema-showcase.jpg',
    alt: 'Modern home cinema showcase representing official OTT streaming discovery',
    cta: 'Browse Subscriptions',
  },
  {
    href: '/digital-products/',
    eyebrow: 'Digital Products Store · Global Ready',
    title: 'CV Templates, Prompt Packs & Guides',
    description:
      'Downloadable templates, spreadsheets, and guides with display-only FX currency estimates across worldwide markets.',
    image: '/assets/marketplace/digital-products-showcase.jpg',
    alt: 'Minimalist layout of digital templates, notebook, and creative tools',
    cta: 'View Digital Products',
  },
];

const HOMEPAGE_FAQS = [
  {
    question: 'Do PlayBeat Digital browser tools upload my files or data?',
    answer:
      'No. All 20 browser utilities—including PDF compression/splitting, image resizing, invoice PDF generation, password generation, JSON formatting, and Base64—run locally in your browser. Your files and text never leave your device.',
  },
  {
    question: 'Can visitors from any country use PlayBeat Digital?',
    answer:
      'Yes. PlayBeat Digital is a worldwide marketplace supporting nearly 200 ISO countries and currencies. The neutral default is US / USD, and you can switch to your preferred country and currency anytime in the header.',
  },
  {
    question: 'Are currency conversions exact checkout prices?',
    answer:
      'No. Non-USD converted figures are clearly labeled display-only estimates derived from cached exchange rates or a dated reference snapshot. Always confirm final billing on the official provider checkout.',
  },
  {
    question: 'Does PlayBeat Digital sell unauthorized CD keys or fake discounts?',
    answer:
      'Never. We link to official storefronts, publisher portals, and verified affiliate partners only, with no fabricated stock counters, fake ratings, or charity totals.',
  },
];

const CURATED_PICKS = GAMING_TRENDING_LIST.slice(0, 6)
  .map((entry) => ({
    entry,
    item: GAMING_CATALOG.find((i) => i.id === entry.itemId),
  }))
  .filter((x): x is { entry: typeof x.entry; item: NonNullable<typeof x.item> } => Boolean(x.item));

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { globalCountry, fxSnapshot } = useCountry();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ToolCategory>('All');
  const [toolFilter, setToolFilter] = useState('');

  const filteredTools = TOOLS_REGISTRY.filter((tool) => {
    const matchesCat = selectedCategory === 'All' || tool.category === selectedCategory;
    if (!matchesCat) return false;
    const q = toolFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      tool.name.toLowerCase().includes(q) ||
      tool.category.toLowerCase().includes(q) ||
      tool.shortDescription.toLowerCase().includes(q) ||
      tool.searchAliases.some((a) => a.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-0">
      <SeoSchema
        title="PlayBeat Digital – Global Gaming Hub, 20 Free Browser Tools & AI Marketplace"
        description="Worldwide digital marketplace combining PC, console & mobile gaming discovery, 20 private browser utilities, AI tools directory, official subscriptions, and digital templates."
        canonicalPath="/"
        isHomepage
      />

      {/* SECTION 1–2: Cinematic Dark 3D Global Hero + Problem-Solver Search */}
      <section className="relative bg-[#090D16] text-white overflow-hidden border-b border-slate-800/80">
        <div
          className="absolute inset-0 opacity-30 pointer-events-none bg-[radial-gradient(circle_at_15%_20%,rgba(56,189,248,0.28),transparent_42%),radial-gradient(circle_at_85%_30%,rgba(139,92,246,0.32),transparent_46%)]"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-cyan-300">
                <Globe className="w-4 h-4" aria-hidden="true" />
                <span>Global Digital Marketplace</span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span>
                  {globalCountry.flag} {globalCountry.name} ({globalCountry.currencyCode})
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span>196 Markets</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.08] text-balance">
                Play globally.{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                  Solve anything instantly.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                Your unified hub for PC, console &amp; mobile gaming discovery, 20 private zero-upload browser tools, official AI directories, digital subscriptions, and templates — built for visitors everywhere.
              </p>

              {/* Prominent Problem-Solving Search */}
              <div className="pt-1">
                <GlobalSearchBar onNavigate={onNavigate} variant="hero-dark" />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="/gaming/"
                  onClick={(e) => onNavigate('/gaming/', e)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 transition-colors"
                >
                  <Gamepad2 className="w-4 h-4" aria-hidden="true" />
                  <span>Explore Gaming Hub</span>
                </a>
                <a
                  href="#tools-directory"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-slate-800/90 hover:bg-slate-700 border border-slate-700 transition-colors"
                >
                  <Wrench className="w-4 h-4 text-violet-300" aria-hidden="true" />
                  <span>Use {TOOLS_REGISTRY.length} Free Tools</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  Zero file uploads on tools
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                  Official store links only
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-violet-400" aria-hidden="true" />
                  No signup required
                </span>
              </div>
            </motion.div>

            {/* Existing Interactive 3D Hero Scene Preserved */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <ThreeHeroScene onSelectCategory={(cat) => setSelectedCategory(cat as 'All' | ToolCategory)} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 3–5: Dark Cinematic Global Gaming Department + Trending + Top-Ups */}
      <section className="bg-[#0B101D] text-white py-14 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-cyan-300">
                Gaming Department · 11 Dedicated Routes
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                PC, Console, Mobile, Top-Ups &amp; Gift Cards
              </h2>
            </div>
            <a
              href="/gaming/"
              onClick={(e) => onNavigate('/gaming/', e)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
            >
              <span>Open Full Gaming Hub</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GAMING_SPOTLIGHT_CARDS.map((card) => (
              <a
                key={card.href}
                href={card.href}
                onClick={(e) => onNavigate(card.href, e)}
                className="group relative h-60 rounded-2xl overflow-hidden border border-slate-800 hover:border-cyan-400/50 transition-colors flex flex-col justify-end p-5"
              >
                <img
                  src={card.image}
                  alt={card.alt}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#090D16]/45 to-transparent" />
                <div className="relative z-10 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">{card.title}</h3>
                    <ArrowUpRight className="w-4 h-4 text-cyan-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <p className="text-xs text-slate-300">{card.subtitle}</p>
                </div>
              </a>
            ))}
          </div>

          {/* Quick Category Strip */}
          <div className="flex flex-wrap gap-2">
            {GAMING_CATEGORIES.slice(1).map((cat) => (
              <a
                key={cat.slug}
                href={cat.path}
                onClick={(e) => onNavigate(cat.path, e)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 border border-slate-800 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors"
              >
                {cat.label}
              </a>
            ))}
          </div>

          {/* Curated Picks (Explicitly Labeled Editorial — Zero Fake Stats) */}
          <div className="rounded-3xl bg-[#0F1629] border border-slate-800 p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-violet-300">
                  Editorial Curated Picks (Not live sales rankings)
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                  Featured Games &amp; Top-Ups Worldwide
                </h3>
              </div>
              <a
                href="/gaming/game-topups/"
                onClick={(e) => onNavigate('/gaming/game-topups/', e)}
                className="text-xs font-semibold text-cyan-300 hover:underline whitespace-nowrap"
              >
                Open Top-Up Compatibility Helper &rarr;
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {CURATED_PICKS.map(({ entry, item }) => {
                const destCat = item.categoryRoutes[1] || 'gaming';
                const dest = destCat === 'gaming' ? '/gaming/' : `/gaming/${destCat}/`;
                return (
                  <a
                    key={`${entry.platform}-${entry.itemId}`}
                    href={dest}
                    onClick={(e) => onNavigate(dest, e)}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-violet-400/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {entry.platform} · {entry.sourceLabel} · {entry.lastUpdated}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-cyan-300 shrink-0">&rarr;</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6–7: Clean High-Contrast Everyday Instant Tools Center (All 20 Real Tools) */}
      <section
        id="tools-directory"
        className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8 scroll-mt-16"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Instant Browser Tools · {TOOLS_REGISTRY.length} Real Client-Side Utilities
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Everyday Problem-Solving Tools — Zero Uploads
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              PDF, image, office, invoicing, currency, utility, and developer tools that execute privately inside your browser memory. Every tool card links directly to a working utility.
            </p>
          </div>

          <input
            type="search"
            value={toolFilter}
            onChange={(e) => setToolFilter(e.target.value)}
            placeholder="Filter tools (e.g., split, invoice, JSON)..."
            aria-label="Filter browser tools"
            className="w-full md:w-72 px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter tools by category"
          className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit"
        >
          {TOOL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredTools.length === 0 ? (
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-600 dark:text-slate-400">
            No tools matched &ldquo;{toolFilter}&rdquo;.{' '}
            <button
              type="button"
              onClick={() => {
                setToolFilter('');
                setSelectedCategory('All');
              }}
              className="text-indigo-600 dark:text-indigo-400 font-semibold underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <AdSlot id="ad-slot-mid" />
      </div>

      {/* SECTION 8–10: AI Tools, Digital Subscriptions & Digital Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Global Digital Ecosystem</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            AI Directory, Subscriptions &amp; Digital Products
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {MARKETPLACE_PILLARS.map((pillar) => (
            <a
              key={pillar.href}
              href={pillar.href}
              onClick={(e) => onNavigate(pillar.href, e)}
              className="group rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 transition-colors flex flex-col"
            >
              <div className="h-44 overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                  src={pillar.image}
                  alt={pillar.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col space-y-2.5">
                <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                  {pillar.eyebrow}
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {pillar.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                  {pillar.description}
                </p>
                <div className="pt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>{pillar.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* SECTION 11–13: Guides, Global Currency & Trust Architecture */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-5">
        <a
          href="/blog/"
          onClick={(e) => onNavigate('/blog/', e)}
          className="rounded-2xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 transition-colors space-y-2"
        >
          <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Practical Guides &amp; Tutorials
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Step-by-step articles for compressing photos, preparing passport prints, merging PDFs, and navigating official portals.
          </p>
        </a>

        <div className="rounded-2xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <Globe className="w-5 h-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Global Market &amp; FX Transparency
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Viewing {globalCountry.flag} {globalCountry.name} ({globalCountry.currencyCode}). Non-USD prices use{' '}
            {fxSnapshot.source === 'live-cached' ? 'cached live FX rates' : 'a dated reference FX snapshot'}{' '}
            ({fxSnapshot.lastUpdated.slice(0, 10)}) as display-only estimates.
          </p>
        </div>

        <div className="rounded-2xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Honest Listings &amp; Zero Uploads
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Every browser tool runs locally. Marketplace listings link strictly to official stores with zero fake reviews, fake discounts, or fabricated stock.
          </p>
        </div>
      </section>

      {/* SECTION 14: FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 pb-6">
        <FAQ items={HOMEPAGE_FAQS} title="Frequently Asked Questions" />
      </section>
    </div>
  );
};
