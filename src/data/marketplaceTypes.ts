import type { CountryCode } from './countries.ts';

export type MarketplaceItemType = 'ai_tool' | 'ott_provider' | 'digital_product';

export type AiCategory =
  | 'AI Chatbots'
  | 'AI Research'
  | 'AI Image Generation'
  | 'AI Video'
  | 'AI Voice'
  | 'AI Productivity';

export type AiFilterTag =
  | 'Free Tools'
  | 'Paid Tools'
  | 'AI Writing'
  | 'AI Image'
  | 'AI Video'
  | 'AI Voice'
  | 'Research'
  | 'Productivity'
  | 'Coding';

export type OttFilterTag =
  | 'Movies'
  | 'Web Series'
  | 'Live Sports'
  | 'Kids & Family'
  | 'Anime'
  | 'Arabic Content'
  | 'South Asian Content'
  | 'Bangla Content'
  | 'Turkish Dramas';

export type DigitalProductCategory =
  | 'CV Templates'
  | 'Cover Letter Templates'
  | 'Social Media Templates'
  | 'AI Prompt Packs'
  | 'Business Document Templates'
  | 'Student Application Guides'
  | 'Productivity Spreadsheets'
  | 'Ebooks & Practical Guides';

export interface SubscriptionPlanInfo {
  name: string;
  duration: string;
  priceAmount: number | null;
  currencyCode: string;
  resolutionOrTier?: string;
  verified: boolean;
}

export interface CountryOffer {
  countryCode: CountryCode;
  isAvailable: boolean;
  availabilityNote: string;
  currencyCode: 'BDT' | 'PKR' | 'AED' | 'QAR' | 'SAR';
  priceAmount: number | null;
  originalPriceAmount?: number | null;
  billingPeriod?: string;
  priceVerified: boolean;
  plans?: SubscriptionPlanInfo[];
  affiliateUrl: string | null;
  affiliateNetwork?: string | null;
  officialOverrideUrl?: string | null;
  genuineDiscountNote?: string | null;
  lastPriceVerifiedAt: string | null;
}

export interface MarketplaceItem {
  id: string;
  slug: string;
  itemType: MarketplaceItemType;
  name: string;
  shortDescription: string;
  fullDescription: string;
  primaryCategory: string;
  categories: string[];
  filterTags: string[];
  brandMonogram: string;
  logoUrl?: string | null;
  accentColor: string;
  secondaryColor?: string;
  officialUrl: string;
  supportedDevices?: string[];
  planSummary: string;
  hasFreeTier: boolean | null;
  isEditorialPick: boolean;
  isSponsored: boolean;
  sponsoredLabel?: string | null;
  sponsoredRank?: number | null;
  resellerEnabled: boolean;
  resellerAuthorizationNote?: string | null;
  verificationStatus: 'verified' | 'editorial' | 'pending_verification';
  lastVerifiedDate: string;
  status: 'published' | 'draft' | 'archived';
  displayOrder: number;
  countryOffers: Record<CountryCode, CountryOffer>;
  /** Digital product metadata — never includes downloadable paid file URLs in public state */
  deliveryFormat?: string;
  includedFilesSummary?: string;
  isCheckoutReady?: boolean;
}

export interface PaymentGatewayConfig {
  id: string;
  countryCode: CountryCode;
  providerName: string;
  currencyCode: 'BDT' | 'PKR' | 'AED' | 'QAR' | 'SAR';
  isEnabled: boolean;
  complianceStatus: 'configuration_required' | 'testing' | 'verified_live';
  merchantEligibilityNote: string;
  envSecretNames: string[];
}

export interface AffiliateClickSummary {
  itemSlug: string;
  countryCode: CountryCode;
  linkKind: 'affiliate' | 'official' | 'sponsored';
  clicks: number;
}
