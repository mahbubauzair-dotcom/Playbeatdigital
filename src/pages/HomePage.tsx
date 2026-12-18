import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { AdSlot } from '../components/AdSlot';
import { FAQ } from '../components/FAQ';
import { SeoSchema } from '../components/SeoSchema';
import { ThreeHeroScene } from '../components/ThreeHeroScene';
import { ToolCard } from '../components/ToolCard';
import { useCountry } from '../context/CountryContext';
import { SUPPORTED_COUNTRIES } from '../data/countries';
import { TOOLS_REGISTRY, ToolCategory } from '../data/toolsRegistry';

interface HomePageProps {
  onNavigate: (href: string, e?: React.MouseEvent<HTMLAnchorElement>) => void;
}

const CATEGORIES: ('All' | ToolCategory)[] = [
  'All',
  'PDF Tools',
  'Image Tools',
  'Utility Tools',
];

const QUICK_SEARCH_ALIASES = [
  'Photo to 50KB',
  'PDF joiner',
  'Passport picture',
  'Date of birth calculator',
  'Urdu typing',
];

const MARKETPLACE_PILLARS = [
  {
    href: '/ai-tools/',
    eyebrow: 'AI Tools Directory · 17 Listed Apps',
    title: 'Chatbots, Image, Video, Voice & Research',
    description:
      'Compare ChatGPT, Google Gemini, Claude, DeepSeek, Perplexity, NotebookLM, Runway, Kling, ElevenLabs, Canva, and more with honest availability and plan context.',
    image: '/assets/marketplace/ai-tools-showcase.jpg',
    alt: 'Editorial showcase of AI productivity and creative studio tools',
    cta: 'Explore AI Tools',
  },
  {
    href: '/ott-subscriptions/',
    eyebrow: 'OTT Discovery · 7 Regional & Global Providers',
    title: 'Official Streaming Across South Asia & GCC',
    description:
      'Browse Netflix, Chorki, Bongo, Hoichoi, Tamasha, OSN+, and STARZPLAY with country-by-country licensing context and official subscription links only.',
    image: '/assets/marketplace/ott-cinema-showcase.jpg',
    alt: 'Modern home cinema showcase representing official OTT streaming discovery',
    cta: 'Browse OTT Subscriptions',
  },
  {
    href: '/digital-products/',
    eyebrow: 'Digital Products Store · 8 Categories',
    title: 'CV Templates, Prompt Packs & Practical Guides',
    description:
      'Student kits, cover letters, social templates, spreadsheets, and guides prepared for BDT, PKR, AED, QAR, and SAR markets with protected post-payment delivery.',
    image: '/assets/marketplace/digital-products-showcase.jpg',
    alt: 'Minimalist layout of digital templates, notebook, and creative tools',
    cta: 'View Digital Products',
  },
];

const HOMEPAGE_FAQS = [
  {
    question: 'Are my photos and PDF documents uploaded to any server?',
    answer:
      'No. Every file tool on PlayBeat Tools runs locally inside your web browser using HTML5 Canvas, PDF.js, and pdf-lib. Your personal photographs, transcripts, and identity documents never leave your device.',
  },
  {
    question: 'Do I need to create an account or pay to download files?',
    answer:
      'No. PlayBeat Tools is free to use with no signup, no watermarks, and no daily download quotas.',
  },
  {
    question: 'How does the multi-country marketplace handle pricing and OTT availability?',
    answer:
      'Select Bangladesh, Pakistan, UAE, Qatar, or Saudi Arabia in the header to view locally relevant context and currency labels. We never assume the same price or availability across countries, and unverified offers clearly link to the official provider checkout.',
  },
  {
    question: 'Does PlayBeat Digital host streams or sell shared OTT accounts?',
    answer:
      'Never. We only link to official streaming providers and authorized offers. We do not host copyrighted content, shared accounts, or VPN bypass instructions.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { country, setCountryCode } = useCountry();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ToolCategory>('All');

  const filteredTools = TOOLS_REGISTRY.filter((tool) => {
    const matchesCategory =
      selectedCategory === 'All' || tool.category === selectedCategory;

    if (!matchesCategory) return false;
    if (!searchQuery.trim()) return true;

    const q = searchQuery.trim().toLowerCase();
    return (
      tool.name.toLowerCase().includes(q) ||
      tool.category.toLowerCase().includes(q) ||
      tool.shortDescription.toLowerCase().includes(q) ||
      tool.targetKeyword.toLowerCase().includes(q) ||
      tool.searchAliases.some((alias) => alias.toLowerCase().includes(q))
    );
  });

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  const handle3DSelectCategory = (cat: 'All' | ToolCategory) => {
    setSelectedCategory(cat);
    const directorySection = document.getElementById('tools-directory');
    if (directorySection) {
      directorySection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-12">
      <SeoSchema
        title="PlayBeat Tools – Free Online PDF, Photo & Form Utilities"
        description="Free browser-based tools to compress photos to 50KB, resize passport pictures, merge and reduce PDFs, calculate age, count words, make QR codes and type Urdu."
        canonicalPath="/"
        isHomepage
      />

      {/* Subtle Background Glowing Ambient Spheres */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-10 left-1/4 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-indigo-500/10 dark:bg-indigo-600/15 blur-3xl" />
        <div className="absolute top-40 -right-10 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-purple-500/10 dark:bg-purple-600/15 blur-3xl" />
      </div>

      {/* 1. Modern 3D Animated Hero Section */}
      <motion.section
        initial={{ opacity: 0, scale: 0.94, rotateX: 12 }}
        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
        transition={{
          duration: 0.75,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{
          transformPerspective: 1200,
          transformStyle: 'preserve-3d',
        }}
        className="relative rounded-3xl bg-gradient-to-b from-white/95 via-white/80 to-slate-50/90 dark:from-slate-900/95 dark:via-slate-900/80 dark:to-slate-950/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 p-6 sm:p-8 md:p-10 shadow-2xl shadow-indigo-500/5 dark:shadow-indigo-950/20 overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Headline, Brand Promise & CTAs */}
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200/60 dark:border-indigo-800/60 text-xs font-semibold text-indigo-700 dark:text-indigo-300 shadow-2xs">
              <Sparkles
                className="w-3.5 h-3.5 text-indigo-500"
                aria-hidden="true"
              />
              <span>
                {country.flag} {country.name} ({country.currencyCode}) · Free Tools &amp; Digital Discovery
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <span>Everyday tools. Simple, fast and free.</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-600 dark:text-slate-300">No signup</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-600 dark:text-slate-300">Files stay on your device</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15] text-balance">
              Free tools &amp; <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-500 dark:from-indigo-400 dark:via-purple-300 dark:to-sky-400 bg-clip-text text-transparent">
                digital discovery.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Use 10 instant browser-based PDF and photo utilities with zero uploads—or discover AI tools, official OTT streaming platforms, and digital templates tailored for BD, PK, UAE, QA, and SA.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="#tools-directory"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/35 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
              >
                <span>Explore 10 Free Tools</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="/ai-tools/"
                onClick={(e) => onNavigate('/ai-tools/', e)}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <span>AI Tools Directory</span>
              </a>

              <a
                href="/ott-subscriptions/"
                onClick={(e) => onNavigate('/ott-subscriptions/', e)}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <span>OTT Subscriptions</span>
              </a>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>No signup needed</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>Files stay on your device</span>
              </span>
            </div>
          </div>

          {/* Right Column: Interactive 3D Three.js Hero Scene */}
          <div className="lg:col-span-6 relative">
            <ThreeHeroScene onSelectCategory={handle3DSelectCategory} />
          </div>
        </div>
      </motion.section>

      {/* 2. Unified Multi-Country Marketplace Discovery Showcase */}
      <section aria-labelledby="marketplace-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              PlayBeat Digital Ecosystem · {country.flag} {country.name} ({country.currencyCode})
            </div>
            <h2
              id="marketplace-heading"
              className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5"
            >
              AI Tools, Official OTT &amp; Digital Products
            </h2>
          </div>
          <a
            href={`/${country.slug}/`}
            onClick={(e) => onNavigate(`/${country.slug}/`, e)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Open {country.name} Edition</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MARKETPLACE_PILLARS.map((pillar, idx) => (
            <motion.a
              key={pillar.href}
              href={pillar.href}
              onClick={(e) => onNavigate(pillar.href, e)}
              initial={{ opacity: 0, scale: 0.96, rotateX: 8 }}
              whileInView={{ opacity: 1, scale: 1, rotateX: 0 }}
              viewport={{ once: true, margin: '-20px' }}
              transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformPerspective: 1000 }}
              className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/60 dark:hover:border-indigo-500/60 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-xl hover:shadow-slate-900/5 dark:hover:shadow-black/30 transition-all"
            >
              <div>
                <div className="relative h-40 overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={pillar.image}
                    alt={pillar.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                    {pillar.eyebrow}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                  <span>{pillar.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </motion.a>
          ))}
        </div>

        {/* 5-Country Market Strip */}
        <div className="rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
            <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
            <span>
              <strong className="text-slate-900 dark:text-white">5 Regional Markets:</strong> Switch anytime to view local currencies and verified regional availability.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {SUPPORTED_COUNTRIES.map((c) => {
              const active = c.code === country.code;
              return (
                <a
                  key={c.code}
                  href={`/${c.slug}/`}
                  onClick={(e) => {
                    setCountryCode(c.code);
                    onNavigate(`/${c.slug}/`, e);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-500/60'
                  }`}
                >
                  <span aria-hidden="true">{c.flag}</span>
                  <span>{c.name}</span>
                  <span className={active ? 'text-indigo-100' : 'text-slate-400'}>
                    {c.currencyCode}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Top Ad Slot (collapsed by default) */}
      <AdSlot id="ad-slot-top" />

      {/* 3. Live Tool Search, Category Filters & All 10 3D Tilt Cards */}
      <section id="tools-directory" aria-labelledby="directory-heading" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              <h2
                id="directory-heading"
                className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight"
              >
                All 10 Browser Utilities
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              Your files are processed in your browser and never uploaded.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter tools by category"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100/90 dark:bg-slate-800/90 backdrop-blur-md rounded-xl border border-slate-200/60 dark:border-slate-700/60 self-start shadow-inner"
          >
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm shadow-slate-900/5'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Live Search Input + Quick Alias Suggestions */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 space-y-3.5 shadow-sm">
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by tool name, category, or task (e.g., Photo to 50KB, PDF joiner, Passport picture, Urdu typing)..."
              aria-label="Search tools by name, category, or alias"
              className="w-full pl-11 pr-24 py-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-inner"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 px-2 py-1 rounded-md text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-600 dark:text-slate-300">Quick suggestions:</span>
            {QUICK_SEARCH_ALIASES.map((alias, idx) => (
              <React.Fragment key={alias}>
                <button
                  type="button"
                  onClick={() => setSearchQuery(alias)}
                  className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  {alias}
                </button>
                {idx < QUICK_SEARCH_ALIASES.length - 1 && (
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* 3D Tilt Tool Cards Grid or Friendly Empty State */}
        {filteredTools.length === 0 ? (
          <div className="p-8 sm:p-12 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-800 text-center space-y-3 shadow-sm">
            <div className="text-base font-bold text-slate-900 dark:text-slate-100">
              No tools matched &ldquo;{searchQuery}&rdquo; in {selectedCategory}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              Try searching for terms like &ldquo;50KB&rdquo;, &ldquo;PDF&rdquo;, &ldquo;Passport&rdquo;, &ldquo;Age&rdquo;, or &ldquo;Urdu&rdquo;, or reset the active filters below.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm cursor-pointer"
            >
              Clear Search &amp; Show All 10 Tools
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTools.map((tool, idx) => (
              <ToolCard key={tool.slug} tool={tool} index={idx} onNavigate={onNavigate} />
            ))}
          </div>
        )}
      </section>

      {/* 4. "Get your form files ready" Workflow Section */}
      <section
        aria-labelledby="form-files-ready-heading"
        className="rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 p-6 sm:p-8 shadow-sm"
      >
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-amber-500" />
          <h2
            id="form-files-ready-heading"
            className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight"
          >
            Get your form files ready
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          Submitting an online admission, scholarship, or job application in Bangladesh, Pakistan, India, or the GCC? Follow these direct links to prepare every required attachment and field in minutes:
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              1. Candidate Photos &amp; Signatures
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Crop your portrait to 35×45 mm or 2×2 inches at 300 DPI, resize dimensions, and compress to 20KB or 50KB JPEG limits:
            </p>
            <ul className="space-y-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <li>
                <a
                  href="/passport-photo-maker/"
                  onClick={(e) => onNavigate('/passport-photo-maker/', e)}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <span>Passport Photo Maker (35×45mm, 2×2 &amp; Print Sheet)</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </li>
              <li>
                <a
                  href="/compress-image/"
                  onClick={(e) => onNavigate('/compress-image/', e)}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <span>Compress Image to 50KB or 20KB</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </li>
              <li>
                <a
                  href="/resize-image/"
                  onClick={(e) => onNavigate('/resize-image/', e)}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <span>Resize Image by Pixels, Percentage or KB</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              2. Transcripts, Certificates &amp; PDFs
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Turn phone photos of degrees and ID cards into PDFs, combine multiple mark sheets, and shrink scanned PDF sizes:
            </p>
            <ul className="space-y-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <li>
                <a
                  href="/jpg-to-pdf/"
                  onClick={(e) => onNavigate('/jpg-to-pdf/', e)}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <span>JPG to PDF Converter (A4, Letter &amp; Fit)</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </li>
              <li>
                <a
                  href="/merge-pdf/"
                  onClick={(e) => onNavigate('/merge-pdf/', e)}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <span>Merge PDF Online Free</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </li>
              <li>
                <a
                  href="/compress-pdf/"
                  onClick={(e) => onNavigate('/compress-pdf/', e)}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <span>Compress PDF to 100KB, 200KB or 500KB</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              3. Form Details, Essays &amp; Urdu Fields
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Verify your exact cutoff age, check personal statement word counts, type Urdu fields, or generate CV QR codes:
            </p>
            <ul className="space-y-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <li>
                <a
                  href="/age-calculator/"
                  onClick={(e) => onNavigate('/age-calculator/', e)}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <span>Age Calculator by Date of Birth</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </li>
              <li>
                <a
                  href="/word-counter/"
                  onClick={(e) => onNavigate('/word-counter/', e)}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <span>Word &amp; Character Counter</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </li>
              <li>
                <a
                  href="/qr-code-generator/"
                  onClick={(e) => onNavigate('/qr-code-generator/', e)}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <span>QR Code Generator (URL, Text, WiFi)</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </li>
              <li>
                <a
                  href="/urdu-keyboard/"
                  onClick={(e) => onNavigate('/urdu-keyboard/', e)}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <span>Online Urdu Keyboard (Phonetic)</span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 5. "Why PlayBeat Digital?" Value Proposition */}
      <section
        aria-labelledby="why-heading"
        className="rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 p-6 sm:p-8 space-y-4 shadow-sm"
      >
        <h2
          id="why-heading"
          className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight"
        >
          Why PlayBeat Digital?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="space-y-1.5">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 inline-flex items-center justify-center text-xs">
                01
              </span>
              <span>100% Client-Side Privacy</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Files are processed entirely within your web browser using HTML5 Canvas, WebAssembly, and local JavaScript libraries. Your documents and photos are never uploaded to any remote server.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 inline-flex items-center justify-center text-xs">
                02
              </span>
              <span>Fast &amp; Free With No Signup</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              No account creation, no email signups, no watermarks, and no hidden subscriptions for any of our 10 browser utilities. Open the tool you need and finish in seconds.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 inline-flex items-center justify-center text-xs">
                03
              </span>
              <span>Honest Multi-Country Discovery</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Explore AI apps, official streaming providers, and templates with transparent country context for Bangladesh, Pakistan, UAE, Qatar, and Saudi Arabia—no fake prices or unauthorized streams.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Homepage FAQs */}
      <FAQ items={HOMEPAGE_FAQS} title="Frequently Asked Questions" />

      {/* Bottom Ad Slot (collapsed by default) */}
      <AdSlot id="ad-slot-bottom" />
    </div>
  );
};
