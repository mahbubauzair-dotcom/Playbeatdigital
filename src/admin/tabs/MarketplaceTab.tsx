import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Globe,
  Lock,
  MousePointerClick,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
} from 'lucide-react';
import { SUPPORTED_COUNTRIES, CountryCode } from '../../data/countries';
import {
  AffiliateClickSummary,
  CountryOffer,
  MarketplaceItem,
  MarketplaceItemType,
  PaymentGatewayConfig,
} from '../../data/marketplaceTypes';
import {
  fetchClickSummariesAdmin,
  fetchMarketplaceCatalog,
  fetchPaymentGateways,
  saveCountryOfferAdmin,
  saveMarketplaceItemAdmin,
} from '../../lib/marketplaceService';

type SubTab = 'ai_tool' | 'ott_provider' | 'digital_product' | 'clicks' | 'payments';

export const MarketplaceTab: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTab>('ai_tool');
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [source, setSource] = useState<'supabase' | 'seed'>('seed');
  const [sourceNote, setSourceNote] = useState<string | null>(null);
  const [gateways, setGateways] = useState<PaymentGatewayConfig[]>([]);
  const [clicks, setClicks] = useState<AffiliateClickSummary[]>([]);
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);
  const [editCountry, setEditCountry] = useState<CountryCode>('BD');
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setStatusMessage(null);
    const catalogRes = await fetchMarketplaceCatalog(undefined, true);
    setItems(catalogRes.items);
    setSource(catalogRes.source);
    setSourceNote(catalogRes.note || null);

    const gwRes = await fetchPaymentGateways();
    setGateways(gwRes.gateways);

    const clickRes = await fetchClickSummariesAdmin();
    setClicks(clickRes);
  };

  useEffect(() => {
    loadData();
  }, []);

  const visibleItems =
    subTab === 'ai_tool' || subTab === 'ott_provider' || subTab === 'digital_product'
      ? items.filter((i) => i.itemType === subTab)
      : [];

  const handleStartNew = (type: MarketplaceItemType) => {
    const emptyOffers = {} as Record<CountryCode, CountryOffer>;
    for (const c of SUPPORTED_COUNTRIES) {
      emptyOffers[c.code] = {
        countryCode: c.code,
        isAvailable: false,
        availabilityNote: '',
        currencyCode: c.currencyCode,
        priceAmount: null,
        priceVerified: false,
        affiliateUrl: null,
        lastPriceVerifiedAt: null,
      };
    }
    setSelectedItem({
      id: '',
      slug: '',
      itemType: type,
      name: '',
      shortDescription: '',
      fullDescription: '',
      primaryCategory:
        type === 'ai_tool'
          ? 'AI Chatbots'
          : type === 'ott_provider'
            ? 'Global Streaming'
            : 'CV Templates',
      categories: [],
      filterTags: [],
      brandMonogram: 'PB',
      accentColor: '#4F46E5',
      officialUrl: 'https://',
      planSummary: 'Verify plan on official site',
      hasFreeTier: null,
      isEditorialPick: false,
      isSponsored: false,
      sponsoredLabel: null,
      resellerEnabled: false,
      verificationStatus: 'editorial',
      lastVerifiedDate: new Date().toISOString().slice(0, 10),
      status: 'draft',
      displayOrder: 100,
      countryOffers: emptyOffers,
    });
  };

  const handleSaveItemAndOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    setSaving(true);
    setStatusMessage(null);

    try {
      const itemRes = await saveMarketplaceItemAdmin(selectedItem);
      if (!itemRes.success || !itemRes.id) {
        setStatusMessage({
          type: 'err',
          text: `Could not save to Supabase: ${itemRes.error || 'Ensure marketplace migration SQL is applied and you have admin role.'}`,
        });
        return;
      }

      const offer = selectedItem.countryOffers[editCountry];
      if (offer) {
        const offerRes = await saveCountryOfferAdmin(itemRes.id, offer);
        if (!offerRes.success) {
          setStatusMessage({
            type: 'err',
            text: `Item saved, but ${editCountry} offer failed: ${offerRes.error}`,
          });
          return;
        }
      }

      setStatusMessage({
        type: 'ok',
        text: `Saved "${selectedItem.name}" and ${editCountry} country offer to Supabase.`,
      });
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const updateSelectedOffer = (patch: Partial<CountryOffer>) => {
    if (!selectedItem) return;
    const current = selectedItem.countryOffers[editCountry];
    setSelectedItem({
      ...selectedItem,
      countryOffers: {
        ...selectedItem.countryOffers,
        [editCountry]: {
          ...current,
          ...patch,
        },
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Marketplace Catalog &amp; Monetization
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage AI tools, OTT providers, digital products, country pricing, verified affiliate URLs, sponsored placements, and payment gateway readiness.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Data Source Notice */}
      {source === 'seed' && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 p-4 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold">
              Baseline Seed Catalog Active (Migration Required for Live Edits)
            </div>
            <p>
              {sourceNote} Run{' '}
              <code className="font-mono">
                supabase/migrations/20261218000000_create_marketplace_catalog.sql
              </code>{' '}
              in your Supabase SQL editor to enable persistent database writes with RLS enforcement.
            </p>
          </div>
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
        {[
          { id: 'ai_tool', label: 'AI Tools' },
          { id: 'ott_provider', label: 'OTT Providers' },
          { id: 'digital_product', label: 'Digital Products' },
          { id: 'clicks', label: 'Affiliate Clicks' },
          { id: 'payments', label: 'Payment Gateways' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setSubTab(tab.id as SubTab);
              setSelectedItem(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === tab.id
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {statusMessage && (
        <div
          className={`p-3 rounded-xl text-xs font-medium border ${
            statusMessage.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Catalog Editor Views */}
      {(subTab === 'ai_tool' || subTab === 'ott_provider' || subTab === 'digital_product') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* List */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
                {visibleItems.length} Entries
              </span>
              <button
                type="button"
                onClick={() => handleStartNew(subTab)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Entry</span>
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 max-h-[540px] overflow-y-auto">
              {visibleItems.map((item) => (
                <button
                  key={item.id || item.slug}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className={`w-full text-left p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    selectedItem?.slug === item.slug
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/40'
                      : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {item.name}
                      {item.isSponsored && (
                        <span className="ml-1.5 text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                          Sponsored
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.primaryCategory} · {item.status}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 shrink-0">
                    Edit
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Form Editor */}
          <div className="lg:col-span-7">
            {!selectedItem ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-xs text-slate-500 dark:text-slate-400">
                Select an entry from the list or click &ldquo;Add Entry&rdquo; to edit pricing, availability, affiliate URLs, and sponsored flags.
              </div>
            ) : (
              <form
                onSubmit={handleSaveItemAndOffer}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 text-xs"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {selectedItem.name || 'New Marketplace Item'}
                  </h2>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? 'Saving...' : 'Save Item & Offer'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Name</span>
                    <input
                      type="text"
                      required
                      value={selectedItem.name}
                      onChange={(e) => setSelectedItem({ ...selectedItem, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Slug</span>
                    <input
                      type="text"
                      required
                      value={selectedItem.slug}
                      onChange={(e) => setSelectedItem({ ...selectedItem, slug: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Primary Category</span>
                    <input
                      type="text"
                      required
                      value={selectedItem.primaryCategory}
                      onChange={(e) =>
                        setSelectedItem({ ...selectedItem, primaryCategory: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Official Provider URL</span>
                    <input
                      type="url"
                      value={selectedItem.officialUrl}
                      onChange={(e) =>
                        setSelectedItem({ ...selectedItem, officialUrl: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Short Description</span>
                  <textarea
                    rows={2}
                    required
                    value={selectedItem.shortDescription}
                    onChange={(e) =>
                      setSelectedItem({ ...selectedItem, shortDescription: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </label>

                <div className="flex flex-wrap gap-4 pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedItem.isSponsored}
                      onChange={(e) =>
                        setSelectedItem({ ...selectedItem, isSponsored: e.target.checked })
                      }
                    />
                    <span className="font-medium">Sponsored Placement (Explicitly labeled)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedItem.resellerEnabled}
                      onChange={(e) =>
                        setSelectedItem({ ...selectedItem, resellerEnabled: e.target.checked })
                      }
                    />
                    <span className="font-medium">Authorized Reseller Enabled</span>
                  </label>
                </div>

                {/* Per-Country Offer Controls */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
                      <Globe className="w-4 h-4 text-indigo-600" />
                      <span>Country Offer &amp; Affiliate Override</span>
                    </div>
                    <div className="flex gap-1">
                      {SUPPORTED_COUNTRIES.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => setEditCountry(c.code)}
                          className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                            editCountry === c.code
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {c.flag} {c.code}
                        </button>
                      ))}
                    </div>
                  </div>

                  {selectedItem.countryOffers[editCountry] && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                      <label className="inline-flex items-center gap-2 sm:col-span-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedItem.countryOffers[editCountry].isAvailable}
                          onChange={(e) => updateSelectedOffer({ isAvailable: e.target.checked })}
                        />
                        <span className="font-semibold">
                          Available in {editCountry} ({selectedItem.countryOffers[editCountry].currencyCode})
                        </span>
                      </label>

                      <label className="space-y-1">
                        <span className="font-medium">
                          Verified Price ({selectedItem.countryOffers[editCountry].currencyCode})
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="Leave blank if unverified"
                          value={selectedItem.countryOffers[editCountry].priceAmount ?? ''}
                          onChange={(e) =>
                            updateSelectedOffer({
                              priceAmount: e.target.value ? Number(e.target.value) : null,
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 tabular-nums"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="font-medium">Last Price Verification Date</span>
                        <input
                          type="date"
                          value={selectedItem.countryOffers[editCountry].lastPriceVerifiedAt ?? ''}
                          onChange={(e) =>
                            updateSelectedOffer({
                              lastPriceVerifiedAt: e.target.value || null,
                              priceVerified: Boolean(e.target.value),
                            })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                        />
                      </label>

                      <label className="space-y-1 sm:col-span-2">
                        <span className="font-medium">Verified Affiliate URL (Optional — overrides official link with rel=&quot;sponsored&quot;)</span>
                        <input
                          type="url"
                          placeholder="https://partner.example.com/?ref=..."
                          value={selectedItem.countryOffers[editCountry].affiliateUrl ?? ''}
                          onChange={(e) =>
                            updateSelectedOffer({ affiliateUrl: e.target.value || null })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                        />
                      </label>

                      <label className="space-y-1 sm:col-span-2">
                        <span className="font-medium">Genuine Discount Note (Only when verified)</span>
                        <input
                          type="text"
                          value={selectedItem.countryOffers[editCountry].genuineDiscountNote ?? ''}
                          onChange={(e) =>
                            updateSelectedOffer({ genuineDiscountNote: e.target.value || null })
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                        />
                      </label>
                    </div>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Affiliate Clicks Tab */}
      {subTab === 'clicks' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
              <MousePointerClick className="w-4 h-4 text-indigo-600" />
              <span>Outbound Click Attribution (Zero PII)</span>
            </div>
            <span className="text-xs text-slate-500">
              No revenue claimed until confirmed via affiliate network report
            </span>
          </div>

          {clicks.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
              No outbound clicks recorded in Supabase yet. Clicks are logged automatically once the migration SQL is applied.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2.5 px-4 font-semibold">Item Slug</th>
                  <th className="py-2.5 px-4 font-semibold">Country</th>
                  <th className="py-2.5 px-4 font-semibold">Link Kind</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Clicks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {clicks.map((row) => (
                  <tr key={`${row.itemSlug}-${row.countryCode}-${row.linkKind}`}>
                    <td className="py-2.5 px-4 font-mono">{row.itemSlug}</td>
                    <td className="py-2.5 px-4">{row.countryCode}</td>
                    <td className="py-2.5 px-4 capitalize">{row.linkKind}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold">
                      {row.clicks}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Payment Gateways Tab */}
      {subTab === 'payments' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <span>
              All payment API secrets stay strictly in server-side environment variables — never exposed in browser code or <code className="font-mono">VITE_*</code> variables. Gateways remain disabled until merchant compliance and webhook verification are complete.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gateways.map((gw) => (
              <div
                key={gw.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                    <CreditCard className="w-4 h-4 text-indigo-600" />
                    <span>{gw.providerName}</span>
                  </div>
                  <span className="font-mono text-[11px] text-amber-700 dark:text-amber-400 font-semibold">
                    {gw.isEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div className="text-slate-500 dark:text-slate-400">
                  Market: <strong>{gw.countryCode}</strong> · Currency: <strong>{gw.currencyCode}</strong> · Status: {gw.complianceStatus}
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {gw.merchantEligibilityNote}
                </p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 font-mono flex items-center gap-1.5 flex-wrap">
                  <span>Server env vars:</span>
                  {gw.envSecretNames.map((n) => (
                    <span key={n} className="text-slate-700 dark:text-slate-300">
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Affiliate purchases redirect straight to official partner checkouts rather than processing through PlayBeat Digital.</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </div>
        </div>
      )}
    </div>
  );
};
