export type GamingPlatform =
  | 'PC'
  | 'PlayStation'
  | 'Xbox'
  | 'Nintendo'
  | 'Android'
  | 'iOS'
  | 'Multi-Platform';

export type GamingCategorySlug =
  | 'gaming'
  | 'pc-games'
  | 'playstation'
  | 'xbox'
  | 'nintendo'
  | 'mobile-games'
  | 'game-topups'
  | 'gift-cards'
  | 'subscriptions'
  | 'dlc'
  | 'accessories';

export type GamingSectionKind =
  | 'game'
  | 'topup'
  | 'gift_card'
  | 'subscription'
  | 'dlc'
  | 'accessory';

export type RankingMetricType =
  | 'editorial_curated'
  | 'trending'
  | 'most_played'
  | 'most_downloaded'
  | 'best_selling'
  | 'highest_revenue';

export interface TopUpDenomination {
  id: string;
  label: string;
  amountUnits: string;
  serverOptions: string[];
  regionNote: string;
}

export interface GamingCatalogItem {
  id: string;
  slug: string;
  title: string;
  publisher: string;
  section: GamingSectionKind;
  platforms: GamingPlatform[];
  categoryRoutes: GamingCategorySlug[];
  shortDescription: string;
  artworkImage: string;
  artworkAlt: string;
  accentGradient: string;
  regionLockStatus: 'global_check_store' | 'region_specific' | 'platform_store_only';
  regionNotice: string;
  activationRequirements: string;
  deliveryMethod: string;
  officialStoreUrl: string;
  affiliateUrl: string | null;
  isSponsored: boolean;
  /** Official MSRP/reference in USD only if genuinely known & public; null when pricing must be checked on store */
  referenceUsdPrice: number | null;
  priceSourceLabel: string;
  availabilityStatus: 'listed_official_link' | 'upcoming_announced' | 'affiliate_pending';
  lastVerifiedDate: string;
  tags: string[];
  topUpDenominations?: TopUpDenomination[];
  giftCardRegions?: string[];
  releaseNote?: string;
}

export interface TrendingListEntry {
  rank: number;
  itemId: string;
  platform: GamingPlatform;
  regionScope: string;
  metricType: RankingMetricType;
  sourceLabel: string;
  lastUpdated: string;
}
