export type CountryCode = 'BD' | 'PK' | 'AE' | 'QA' | 'SA';

export type CountrySlug = 'bangladesh' | 'pakistan' | 'uae' | 'qatar' | 'saudi-arabia';

export interface MarketCountry {
  code: CountryCode;
  slug: CountrySlug;
  name: string;
  shortName: string;
  nativeName: string;
  currencyCode: 'BDT' | 'PKR' | 'AED' | 'QAR' | 'SAR';
  currencySymbol: string;
  flag: string;
  region: 'South Asia' | 'GCC / MENA';
  localeHint: string;
  seoTitle: string;
  seoDescription: string;
  heroSummary: string;
  marketNotes: string;
  paymentReadinessNote: string;
  popularUseCases: string[];
  recommendedGateways: string[];
}

export const SUPPORTED_COUNTRIES: MarketCountry[] = [
  {
    code: 'BD',
    slug: 'bangladesh',
    name: 'Bangladesh',
    shortName: 'Bangladesh',
    nativeName: 'বাংলাদেশ',
    currencyCode: 'BDT',
    currencySymbol: '৳',
    flag: '🇧🇩',
    region: 'South Asia',
    localeHint: 'en-BD',
    seoTitle: 'PlayBeat Digital Bangladesh – AI Tools, OTT Guides & Free Utilities (BDT)',
    seoDescription:
      'Discover browser utilities, AI apps, and official OTT platforms available in Bangladesh including Netflix, Chorki, Bongo, and Hoichoi with BDT pricing status.',
    heroSummary:
      'Explore browser-based form utilities, global AI tools, and official South Asian & Bangla streaming platforms relevant to Bangladesh.',
    marketNotes:
      'International card payments for USD-billed AI subscriptions may require dual-currency endorsement in Bangladesh. Always confirm billing currency and VAT directly with the official provider.',
    paymentReadinessNote:
      'Direct digital product checkout in BDT (৳) awaits SSLCommerz / bKash Merchant onboarding and server-side webhook verification.',
    popularUseCases: [
      'University & job portal photo resizing (50KB / 300×300 / passport)',
      'AI writing, coding, and study assistants with official free tiers',
      'Official Bangla & international OTT streaming subscriptions',
    ],
    recommendedGateways: ['SSLCommerz', 'bKash Merchant', 'Nagad Merchant'],
  },
  {
    code: 'PK',
    slug: 'pakistan',
    name: 'Pakistan',
    shortName: 'Pakistan',
    nativeName: 'پاکستان',
    currencyCode: 'PKR',
    currencySymbol: 'Rs',
    flag: '🇵🇰',
    region: 'South Asia',
    localeHint: 'en-PK',
    seoTitle: 'PlayBeat Digital Pakistan – AI Tools, OTT Guides & Free Utilities (PKR)',
    seoDescription:
      'Free form utilities (photo 50KB, passport photo, Urdu keyboard), AI tools directory, and official OTT platforms in Pakistan including Netflix, Tamasha, and STARZPLAY.',
    heroSummary:
      'Prepared for Pakistani students, freelancers, and creators — combining free local browser utilities, Urdu typing, AI platforms, and verified OTT discovery.',
    marketNotes:
      'Some global AI and OTT platforms bill in USD while local telecom/wallet bundles (JazzCash, EasyPaisa, carrier billing) may offer PKR billing. Always check the official checkout screen before paying.',
    paymentReadinessNote:
      'Direct digital product checkout in PKR (Rs) awaits PayFast / JazzCash / EasyPaisa merchant approval and API integration.',
    popularUseCases: [
      'FPSC / PPSC / university application photo & PDF preparation',
      'Phonetic Urdu typing and scholarship essay word counting',
      'Cricket, drama, and film streaming via official Pakistani platforms',
    ],
    recommendedGateways: ['PayFast Pakistan', 'JazzCash Merchant', 'EasyPaisa'],
  },
  {
    code: 'AE',
    slug: 'uae',
    name: 'United Arab Emirates',
    shortName: 'UAE',
    nativeName: 'الإمارات',
    currencyCode: 'AED',
    currencySymbol: 'AED',
    flag: '🇦🇪',
    region: 'GCC / MENA',
    localeHint: 'en-AE',
    seoTitle: 'PlayBeat Digital UAE – AI Tools, OTT Subscriptions & Free Utilities (AED)',
    seoDescription:
      'Compare AI tools, official OTT platforms available in the UAE (Netflix, OSN+, STARZPLAY), digital templates, and privacy-first browser utilities in AED.',
    heroSummary:
      'Curated for creators, professionals, and households across Dubai, Abu Dhabi, and Sharjah — featuring official AI tools, MENA streaming platforms, and browser utilities.',
    marketNotes:
      'OTT plans in the UAE frequently vary between standalone web subscriptions and du / e& telecom bundles. Verify 4K, live sports rights, and AED pricing on the provider website.',
    paymentReadinessNote:
      'Direct digital product checkout in AED awaits Stripe UAE / Telr merchant compliance activation.',
    popularUseCases: [
      'AI image, video, and voice tools for agencies and content creators',
      'Official Arabic, Hollywood, and South Asian streaming bundles',
      'CV templates, PDF mergers, and passport-sized photo tools',
    ],
    recommendedGateways: ['Stripe UAE', 'Telr', 'Network International'],
  },
  {
    code: 'QA',
    slug: 'qatar',
    name: 'Qatar',
    shortName: 'Qatar',
    nativeName: 'قطر',
    currencyCode: 'QAR',
    currencySymbol: 'QAR',
    flag: '🇶🇦',
    region: 'GCC / MENA',
    localeHint: 'en-QA',
    seoTitle: 'PlayBeat Digital Qatar – AI Tools, OTT Subscriptions & Free Utilities (QAR)',
    seoDescription:
      'Discover AI assistants, official MENA OTT streaming options in Qatar (Netflix, OSN+, STARZPLAY), digital templates, and free browser tools with QAR context.',
    heroSummary:
      'Built for residents, students, and businesses in Qatar seeking official AI tool links, verified regional OTT options, and private local document utilities.',
    marketNotes:
      'Live sports and regional catalog licensing can differ between Qatar and neighboring GCC countries. Check Ooredoo / Vodafone bundle options or official web checkout for exact QAR totals.',
    paymentReadinessNote:
      'Direct digital product checkout in QAR awaits MyFatoorah / SkipCash merchant onboarding.',
    popularUseCases: [
      'Research assistants and productivity suites for students and teams',
      'Official streaming discovery for live sports, films, and Arabic series',
      'Fast document prep with zero server uploads',
    ],
    recommendedGateways: ['MyFatoorah', 'SkipCash'],
  },
  {
    code: 'SA',
    slug: 'saudi-arabia',
    name: 'Saudi Arabia',
    shortName: 'Saudi Arabia',
    nativeName: 'السعودية',
    currencyCode: 'SAR',
    currencySymbol: 'SAR',
    flag: '🇸🇦',
    region: 'GCC / MENA',
    localeHint: 'en-SA',
    seoTitle: 'PlayBeat Digital Saudi Arabia – AI Tools, OTT & Free Utilities (SAR)',
    seoDescription:
      'Explore AI apps, official OTT subscriptions in Saudi Arabia (Netflix, OSN+, STARZPLAY), digital productivity kits, and free browser utilities with SAR guidance.',
    heroSummary:
      'Tailored for Saudi Arabia’s creators, professionals, and families — connecting official AI software, authorized MENA streaming services, and fast local tools.',
    marketNotes:
      'Confirm whether listed OTT or AI plan prices include 15% VAT and check stc / Mobily / Zain billing options directly with each official service.',
    paymentReadinessNote:
      'Direct digital product checkout in SAR awaits Moyasar / HyperPay merchant activation (mada / Apple Pay support).',
    popularUseCases: [
      'AI video, voice, and productivity platforms for modern teams',
      'Official streaming for Arabic dramas, Turkish series, and live sports',
      'Local PDF compression, merging, and passport photo sheets',
    ],
    recommendedGateways: ['Moyasar (mada)', 'HyperPay', 'Tap Payments'],
  },
];

export const COUNTRY_BY_CODE: Record<CountryCode, MarketCountry> = SUPPORTED_COUNTRIES.reduce(
  (acc, c) => {
    acc[c.code] = c;
    return acc;
  },
  {} as Record<CountryCode, MarketCountry>
);

export const COUNTRY_BY_SLUG: Record<CountrySlug, MarketCountry> = SUPPORTED_COUNTRIES.reduce(
  (acc, c) => {
    acc[c.slug] = c;
    return acc;
  },
  {} as Record<CountrySlug, MarketCountry>
);

export const DEFAULT_COUNTRY_CODE: CountryCode = 'BD';

export function formatCurrencyAmount(amount: number | null | undefined, country: MarketCountry): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Check official pricing';
  }
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return country.currencyCode === 'BDT'
    ? `${country.currencySymbol}${formatted}`
    : `${country.currencySymbol} ${formatted}`;
}
