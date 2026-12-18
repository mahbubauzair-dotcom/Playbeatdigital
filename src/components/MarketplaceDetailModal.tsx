import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Globe, Lock, ShieldCheck, X } from 'lucide-react';
import { COUNTRY_BY_CODE, CountryCode, formatCurrencyAmount } from '../data/countries';
import { MarketplaceItem } from '../data/marketplaceTypes';
import {
  isExternalUrl,
  recordOutboundClick,
  resolveOutboundLink,
} from '../lib/marketplaceService';

interface MarketplaceDetailModalProps {
  item: MarketplaceItem | null;
  countryCode: CountryCode;
  onClose: () => void;
  onNavigate?: (href: string, e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const MarketplaceDetailModal: React.FC<MarketplaceDetailModalProps> = ({
  item,
  countryCode,
  onClose,
  onNavigate,
}) => {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  const country = COUNTRY_BY_CODE[countryCode];
  const offer = item?.countryOffers[countryCode];
  const outbound = item ? resolveOutboundLink(item, countryCode) : null;
  const external = outbound ? isExternalUrl(outbound.url) : false;

  return (
    <AnimatePresence>
      {item && outbound && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="marketplace-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-base shrink-0 shadow-sm"
                  style={{ backgroundColor: item.accentColor }}
                  aria-hidden="true"
                >
                  {item.brandMonogram}
                </div>
                <div>
                  <h2
                    id="marketplace-modal-title"
                    className="text-xl font-bold text-slate-900 dark:text-slate-100"
                  >
                    {item.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.primaryCategory}
                    <span aria-hidden="true"> · </span>
                    {item.verificationStatus === 'verified'
                      ? 'Verified Listing'
                      : item.isSponsored
                        ? 'Sponsored Placement'
                        : 'Editorial Discovery Entry'}
                    <span aria-hidden="true"> · </span>
                    Reviewed {item.lastVerifiedDate}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Description */}
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {item.fullDescription}
            </p>

            {/* Market Specific Details */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>
                  {country.flag} {country.name} Market Status ({country.currencyCode})
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {offer?.availabilityNote || 'Verify availability directly with the official provider.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Pricing Status</div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">
                    {offer?.priceVerified && offer.priceAmount !== null
                      ? formatCurrencyAmount(offer.priceAmount, country)
                      : 'Check official checkout for current pricing'}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Plan Structure</div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {item.planSummary}
                  </div>
                </div>
              </div>

              {offer?.genuineDiscountNote && (
                <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{offer.genuineDiscountNote}</span>
                </div>
              )}
            </div>

            {/* Devices & Formats */}
            {(item.supportedDevices && item.supportedDevices.length > 0) && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Supported Platforms / Devices
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {item.supportedDevices.join(' · ')}
                </p>
              </div>
            )}

            {item.itemType === 'digital_product' && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100">
                  <Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Protected Digital Delivery</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.deliveryFormat}. Paid files are stored securely and are never exposed for download prior to verified payment gateway confirmation.
                </p>
                {item.includedFilesSummary && (
                  <p className="text-slate-700 dark:text-slate-300 font-medium">
                    Scope: {item.includedFilesSummary}
                  </p>
                )}
              </div>
            )}

            {/* Availability Across All 5 Markets */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Country Availability Overview
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                {Object.values(item.countryOffers).map((co) => {
                  const c = COUNTRY_BY_CODE[co.countryCode];
                  return (
                    <div
                      key={co.countryCode}
                      className={`p-2 rounded-lg border text-center ${
                        co.isAvailable
                          ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 text-slate-800 dark:text-slate-200'
                          : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-400 dark:text-slate-600'
                      }`}
                    >
                      <div className="text-base leading-none">{c.flag}</div>
                      <div className="font-semibold mt-1 truncate">{c.shortName}</div>
                      <div className="text-[11px]">{co.isAvailable ? 'Listed' : 'Unlisted'}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Trust Disclosure */}
            <div className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>
                {outbound.kind === 'affiliate' || outbound.kind === 'sponsored'
                  ? 'This link may be an affiliate or sponsored placement. Purchases are completed directly on the official partner checkout; PlayBeat Digital does not process third-party subscription payments.'
                  : 'PlayBeat Digital is an independent discovery platform and is not officially endorsed by this provider. Always verify current pricing, taxes, and terms on the official website.'}
              </span>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Close
              </button>
              <a
                href={outbound.url}
                target={external ? '_blank' : undefined}
                rel={outbound.rel || undefined}
                onClick={(e) => {
                  recordOutboundClick(item, countryCode, outbound.kind, outbound.url);
                  if (!external && onNavigate) {
                    onClose();
                    onNavigate(outbound.url, e);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
              >
                <span>
                  {item.itemType === 'ott_provider'
                    ? 'Subscribe Officially'
                    : item.itemType === 'digital_product'
                      ? item.hasFreeTier
                        ? 'Open Free Resource'
                        : 'Inquire / Request Updates'
                      : 'Visit Official Website'}
                </span>
                {external && <ArrowUpRight className="w-3.5 h-3.5" />}
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
