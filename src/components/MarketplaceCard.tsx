import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Info, Lock } from 'lucide-react';
import { COUNTRY_BY_CODE, CountryCode, formatCurrencyAmount } from '../data/countries';
import { MarketplaceItem } from '../data/marketplaceTypes';
import {
  isExternalUrl,
  recordOutboundClick,
  resolveOutboundLink,
} from '../lib/marketplaceService';

interface MarketplaceCardProps {
  item: MarketplaceItem;
  countryCode: CountryCode;
  index?: number;
  onLearnMore: (item: MarketplaceItem) => void;
  onNavigate?: (href: string, e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const MarketplaceCard: React.FC<MarketplaceCardProps> = ({
  item,
  countryCode,
  index = 0,
  onLearnMore,
  onNavigate,
}) => {
  const country = COUNTRY_BY_CODE[countryCode];
  const offer = item.countryOffers[countryCode];
  const outbound = resolveOutboundLink(item, countryCode);
  const external = isExternalUrl(outbound.url);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    setTilt({
      x: ((centerY - y) / centerY) * 5,
      y: ((x - centerX) / centerX) * 5,
    });
    setGlare({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 0.14,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  const availableFlags = Object.values(item.countryOffers)
    .filter((o) => o.isAvailable)
    .map((o) => COUNTRY_BY_CODE[o.countryCode]?.shortName)
    .join(', ');

  const priceDisplay = offer?.priceVerified && offer.priceAmount !== null
    ? `${formatCurrencyAmount(offer.priceAmount, country)}${offer.billingPeriod ? ` / ${offer.billingPeriod}` : ''}`
    : item.itemType === 'digital_product'
      ? `Gateway pending (${country.currencyCode})`
      : `Verify ${country.currencyCode} pricing`;

  const ctaLabel =
    item.itemType === 'ott_provider'
      ? 'Subscribe Officially'
      : item.itemType === 'digital_product'
        ? item.hasFreeTier
          ? 'Open Free Guide'
          : 'Request Updates'
        : 'Visit Official Website';

  const handlePrimaryClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    recordOutboundClick(item, countryCode, outbound.kind, outbound.url);
    if (!external && onNavigate) {
      onNavigate(outbound.url, e);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, rotateX: 10 }}
      whileInView={{ opacity: 1, scale: 1, rotateX: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.04, 0.28),
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{ transformPerspective: 1000 }}
      className="h-full"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transformStyle: 'preserve-3d',
        }}
        className="group relative flex flex-col justify-between h-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/60 dark:hover:border-indigo-500/60 hover:shadow-xl hover:shadow-slate-900/5 dark:hover:shadow-black/30 p-5 sm:p-6 transition-[border-color,box-shadow,transform] duration-200 ease-out overflow-hidden"
      >
        {/* Subtle 3D specular glare */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(79, 70, 229, ${glare.opacity}), transparent 65%)`,
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-4">
          {/* Header: Brand Logo Mark + Title + Clean Unboxed Metadata */}
          <div className="flex items-start gap-3.5">
            <div
              className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center font-bold text-sm text-white shadow-sm overflow-hidden"
              style={{ backgroundColor: item.accentColor }}
              aria-hidden="true"
            >
              {item.logoUrl ? (
                <img
                  src={item.logoUrl}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain bg-white p-1"
                />
              ) : (
                <span>{item.brandMonogram}</span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                  {item.name}
                </h3>
                {item.isSponsored && (
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap shrink-0">
                    Sponsored
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <span>{item.primaryCategory}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {item.hasFreeTier === true
                    ? 'Free tier available'
                    : item.hasFreeTier === false
                      ? 'Paid plan'
                      : 'Check tier'}
                </span>
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
            {item.shortDescription}
          </p>

          {/* Clean unboxed specs */}
          <dl className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">Pricing ({country.shortName})</dt>
              <dd className="font-medium text-slate-800 dark:text-slate-200 text-right tabular-nums truncate">
                {priceDisplay}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">Availability</dt>
              <dd className="text-slate-700 dark:text-slate-300 text-right truncate">
                {offer?.isAvailable ? `Listed in ${country.shortName}` : 'Not listed for ' + country.shortName}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">Markets</dt>
              <dd className="text-slate-600 dark:text-slate-400 text-right truncate">
                {availableFlags || 'Verify region'}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">Reviewed</dt>
              <dd className="text-slate-600 dark:text-slate-400 font-mono text-[11px] tabular-nums">
                {offer?.lastPriceVerifiedAt || item.lastVerifiedDate}
              </dd>
            </div>
          </dl>
        </div>

        {/* Actions Footer */}
        <div className="relative z-10 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <a
            href={outbound.url}
            target={external ? '_blank' : undefined}
            rel={outbound.rel || undefined}
            onClick={handlePrimaryClick}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {item.itemType === 'digital_product' && !item.hasFreeTier && !item.isCheckoutReady && (
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">{ctaLabel}</span>
            {external && <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
          </a>

          <button
            type="button"
            onClick={() => onLearnMore(item)}
            className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Info className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Learn More</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};
