import React from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SeoSchema } from '../components/SeoSchema';

interface PageNavProps {
  onNavigate: (href: string, e: React.MouseEvent<HTMLAnchorElement>) => void;
}

const PolicyLayout: React.FC<{
  title: string;
  description: string;
  canonicalPath: string;
  breadcrumbLabel: string;
  onNavigate: PageNavProps['onNavigate'];
  children: React.ReactNode;
}> = ({ title, description, canonicalPath, breadcrumbLabel, onNavigate, children }) => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
    <SeoSchema
      title={title}
      description={description}
      canonicalPath={canonicalPath}
      breadcrumbs={[{ label: breadcrumbLabel, href: canonicalPath }]}
    />
    <Breadcrumbs
      items={[{ label: breadcrumbLabel, href: canonicalPath }]}
      onNavigate={onNavigate}
    />
    <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
      {children}
    </article>
  </div>
);

export const AffiliateDisclosurePage: React.FC<PageNavProps> = ({ onNavigate }) => (
  <PolicyLayout
    title="Affiliate Disclosure – PlayBeat Digital"
    description="How PlayBeat Digital handles official affiliate links, sponsored placements, and outbound click attribution honestly."
    canonicalPath="/affiliate-disclosure/"
    breadcrumbLabel="Affiliate Disclosure"
    onNavigate={onNavigate}
  >
    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
      Affiliate &amp; Sponsored Listing Disclosure
    </h1>
    <p className="text-xs text-slate-500 dark:text-slate-400">Last updated: December 18, 2026</p>
    <p>
      <strong>PlayBeat Digital</strong> (<code>playbeatdigital.store</code>) is an independent discovery platform featuring free browser utilities, an AI Tools Directory, official OTT subscription discovery, and digital productivity templates.
    </p>
    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">
      1. Affiliate Links
    </h2>
    <p>
      Some outbound links to approved software or streaming partners may include an official affiliate tracking code. If you choose to purchase directly through an official partner site after clicking a disclosed affiliate link, PlayBeat Digital may earn a commission at no extra cost to you. Currently, only verified partner links configured by our administrator are used; otherwise links go directly to the provider’s standard official homepage.
    </p>
    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">
      2. Sponsored Listings
    </h2>
    <p>
      Any paid or sponsored listing is explicitly labeled <strong>Sponsored</strong>. Sponsored placement never alters our factual disclosures, does not create fake user ratings, and is never presented as an independent country-wide popularity ranking.
    </p>
    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">
      3. Privacy During Clicks
    </h2>
    <p>
      Outbound click attribution records only anonymous metadata (item identifier, selected country code, link type, and destination domain). We never attach user filenames, uploaded images, PDF contents, birth dates, or typed tool text to any tracking request.
    </p>
  </PolicyLayout>
);

export const SubscriptionDisclaimerPage: React.FC<PageNavProps> = ({ onNavigate }) => (
  <PolicyLayout
    title="Subscription Disclaimer – PlayBeat Digital"
    description="Important notices regarding OTT availability, pricing verification, official billing, and zero unauthorized streams or shared accounts."
    canonicalPath="/subscription-disclaimer/"
    breadcrumbLabel="Subscription Disclaimer"
    onNavigate={onNavigate}
  >
    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
      Subscription Disclaimer
    </h1>
    <p className="text-xs text-slate-500 dark:text-slate-400">Last updated: December 18, 2026</p>
    <p>
      PlayBeat Digital provides informational discovery for official AI platforms and OTT streaming services across Bangladesh, Pakistan, the United Arab Emirates, Qatar, and Saudi Arabia.
    </p>
    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">
      1. No Unauthorized Hosting or Account Sharing
    </h2>
    <p>
      We do not host, mirror, embed, or stream copyrighted movies, series, or live sports broadcasts. We strictly prohibit and never sell unauthorized shared accounts, cracked licenses, compromised credentials, or unofficial subscription access.
    </p>
    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">
      2. Authorized Reseller Rule
    </h2>
    <p>
      Direct subscription reselling is disabled unless backed by a documented commercial agreement and written provider authorization. All active subscription CTAs direct you to the official provider checkout (or an approved affiliate URL).
    </p>
    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">
      3. Country Availability, Taxes &amp; Currency
    </h2>
    <p>
      Streaming catalogs, live sports rights (including JioHotstar bundles via STARZPLAY MENA), and local taxes (such as VAT or mobile operator fees) differ between countries and billing channels. Always confirm exact terms and pricing on the official checkout screen before subscribing. We never instruct users to use VPNs to bypass geographic licensing restrictions.
    </p>
  </PolicyLayout>
);

export const DigitalProductsPolicyPage: React.FC<PageNavProps> = ({ onNavigate }) => (
  <PolicyLayout
    title="Digital Products Policy – PlayBeat Digital"
    description="Protected delivery, licensing terms, and payment verification requirements for PlayBeat Digital templates and guides."
    canonicalPath="/digital-products-policy/"
    breadcrumbLabel="Digital Products Policy"
    onNavigate={onNavigate}
  >
    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
      Digital Products Policy
    </h1>
    <p className="text-xs text-slate-500 dark:text-slate-400">Last updated: December 18, 2026</p>
    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">
      1. Payment Verification Before Delivery
    </h2>
    <p>
      Paid digital downloads (templates, prompt libraries, spreadsheets, and ebooks) are stored separately from public web assets. Download links are never issued before a payment gateway confirms a settled transaction via server-side verification.
    </p>
    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">
      2. Usage License
    </h2>
    <p>
      Unless otherwise noted on a product page, digital kits are licensed for personal or single-business use. Redistribution, public re-uploading, or reselling templates as standalone downloadable files is not permitted.
    </p>
    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">
      3. Current Gateway Status
    </h2>
    <p>
      Local payment gateways for BDT, PKR, AED, QAR, and SAR remain disabled until merchant compliance onboarding and API credentials are verified. Free guides and all 10 browser utilities remain immediately accessible without payment.
    </p>
  </PolicyLayout>
);

export const RefundPolicyPage: React.FC<PageNavProps> = ({ onNavigate }) => (
  <PolicyLayout
    title="Refund Policy – PlayBeat Digital"
    description="Refund policy for third-party subscriptions and PlayBeat Digital products."
    canonicalPath="/refund-policy/"
    breadcrumbLabel="Refund Policy"
    onNavigate={onNavigate}
  >
    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
      Refund Policy
    </h1>
    <p className="text-xs text-slate-500 dark:text-slate-400">Last updated: December 18, 2026</p>
    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">
      1. Third-Party AI &amp; OTT Subscriptions
    </h2>
    <p>
      When you subscribe to a third-party service (such as Netflix, OSN+, STARZPLAY, Chorki, Bongo, Hoichoi, Tamasha, or any AI provider), your payment is processed directly by that provider or app store. Cancellation and refund requests must be submitted to that official provider under their published refund policy.
    </p>
    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 pt-2">
      2. Direct Digital Products (Once Checkout Launches)
    </h2>
    <p>
      For direct digital products sold by PlayBeat Digital once payment gateways are activated: because downloadable files cannot be returned once accessed, refunds are considered for duplicate charges, accidental payment failures, or defective files that we cannot promptly replace. Contact us via our{' '}
      <a href="/contact/" onClick={(e) => onNavigate('/contact/', e)} className="text-indigo-600 dark:text-indigo-400 underline">
        Contact page
      </a>{' '}
      with your transaction reference.
    </p>
  </PolicyLayout>
);

export const CopyrightNoticePage: React.FC<PageNavProps> = ({ onNavigate }) => (
  <PolicyLayout
    title="Copyright & Trademark Notice – PlayBeat Digital"
    description="Trademark attribution and intellectual property notice for third-party brands listed on PlayBeat Digital."
    canonicalPath="/copyright-notice/"
    breadcrumbLabel="Copyright & Trademarks"
    onNavigate={onNavigate}
  >
    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
      Copyright &amp; Trademark Notice
    </h1>
    <p className="text-xs text-slate-500 dark:text-slate-400">Last updated: December 18, 2026</p>
    <p>
      All third-party product names, service names, trademarks, and brand references displayed in our directories (including ChatGPT, Google Gemini, Claude, DeepSeek, Grok, Microsoft Copilot, Perplexity, NotebookLM, Freepik, Runway, Kling, ElevenLabs, Canva, Notion, Netflix, Chorki, Bongo, Hoichoi, Tamasha, OSN+, STARZPLAY, and JioHotstar) belong strictly to their respective owners.
    </p>
    <p>
      Listing a service on PlayBeat Digital is solely for informational discovery and comparison and does not imply official sponsorship, endorsement, or partnership unless explicitly stated.
    </p>
    <p>
      If you represent a trademark owner or rights holder and would like an entry updated, corrected, or removed, please reach out through our{' '}
      <a href="/contact/" onClick={(e) => onNavigate('/contact/', e)} className="text-indigo-600 dark:text-indigo-400 underline">
        Contact page
      </a>
      .
    </p>
  </PolicyLayout>
);
