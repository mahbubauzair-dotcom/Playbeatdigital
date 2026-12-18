import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { MarketplaceCard } from '../components/MarketplaceCard';
import { MarketplaceDetailModal } from '../components/MarketplaceDetailModal';
import { SeoSchema } from '../components/SeoSchema';
import { useCountry } from '../context/CountryContext';
import { DIGITAL_PRODUCTS_SEED } from '../data/marketplaceSeed';
import { MarketplaceItem } from '../data/marketplaceTypes';
import { fetchMarketplaceCatalog } from '../lib/marketplaceService';

interface DigitalProductsPageProps {
  onNavigate: (href: string, e?: React.MouseEvent<HTMLAnchorElement>) => void;
}

const PRODUCT_CATEGORIES = [
  'All Categories',
  'CV Templates',
  'Cover Letter Templates',
  'Social Media Templates',
  'AI Prompt Packs',
  'Business Document Templates',
  'Student Application Guides',
  'Productivity Spreadsheets',
  'Ebooks & Practical Guides',
];

export const DigitalProductsPage: React.FC<DigitalProductsPageProps> = ({ onNavigate }) => {
  const { country, countryCode } = useCountry();
  const [items, setItems] = useState<MarketplaceItem[]>(DIGITAL_PRODUCTS_SEED);
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchMarketplaceCatalog('digital_product').then((res) => {
      if (!mounted) return;
      setItems(res.items);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredItems =
    selectedCategory === 'All Categories'
      ? items
      : items.filter((i) => i.primaryCategory === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <SeoSchema
        title="Digital Products Store – CV Templates, AI Prompt Packs & Study Guides"
        description="Practical CV kits, cover letter packs, social media templates, AI prompt libraries, productivity spreadsheets, and application guides prepared for BDT, PKR, AED, QAR, and SAR markets."
        canonicalPath="/digital-products/"
        breadcrumbs={[{ label: 'Digital Products', href: '/digital-products/' }]}
      />

      <Breadcrumbs
        items={[{ label: 'Digital Products', href: '/digital-products/' }]}
        onNavigate={onNavigate}
      />

      {/* Hero Split */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm"
      >
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
          <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            Digital Products Store · {country.flag} {country.name} ({country.currencyCode})
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight text-balance">
            Templates, prompt libraries, and practical digital kits.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            Prepared for students, freelancers, and teams across South Asia and the GCC. Paid files stay protected behind server-verified payment confirmation — no fake checkout buttons are shown before local merchant onboarding is complete.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href="/blog/reduce-photo-to-50kb-online-application/"
              onClick={(e) => onNavigate('/blog/reduce-photo-to-50kb-online-application/', e)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
            >
              <span>Read Free Starter Guide</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/digital-products-policy/"
              onClick={(e) => onNavigate('/digital-products-policy/', e)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <span>Delivery &amp; Refund Policy</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] bg-stone-100 dark:bg-slate-800">
          <img
            src="/assets/marketplace/digital-products-showcase.jpg"
            alt="Minimalist isometric layout of digital templates, grid notebook, and stylus"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </motion.section>

      {/* Honest Gateway Readiness Banner */}
      <div className="rounded-2xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex items-start gap-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
        <Lock className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-slate-900 dark:text-slate-100">
            Payment Gateway Readiness — {country.flag} {country.name} ({country.currencyCode})
          </div>
          <p>{country.paymentReadinessNote}</p>
        </div>
      </div>

      {/* Category Filter */}
      <section className="space-y-6">
        <div
          role="tablist"
          aria-label="Filter digital products by category"
          className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl"
        >
          {PRODUCT_CATEGORIES.map((cat) => (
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, idx) => (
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
      </section>

      {/* Protected Delivery Guarantee */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
        <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <p>
          All paid digital product files are stored separately from public catalog listings and remain locked until payment is verified directly with the payment provider.
        </p>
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
