export type GlobalRegion =
  | 'North America'
  | 'Europe'
  | 'Asia-Pacific'
  | 'South Asia'
  | 'Middle East & North Africa'
  | 'Sub-Saharan Africa'
  | 'Latin America & Caribbean'
  | 'Oceania';

export interface GlobalCountry {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  currencyCode: string; // ISO 4217
  currencySymbol: string;
  region: GlobalRegion;
  locale: string;
  flag: string;
  /** Optional note for countries using a shared or pegged currency */
  currencyNote?: string;
}

export function countryCodeToFlag(code: string): string {
  const upper = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return '🌐';
  const offset = 0x1f1e6 - 65;
  return String.fromCodePoint(upper.charCodeAt(0) + offset, upper.charCodeAt(1) + offset);
}

type CountryTuple = [string, string, string, string, GlobalRegion, string, string?];

// Complete worldwide ISO 3166-1 -> ISO 4217 mapping (196 countries & major territories)
const RAW_GLOBAL_COUNTRIES: CountryTuple[] = [
  ['AF', 'Afghanistan', 'AFN', '؋', 'South Asia', 'en-AF'],
  ['AL', 'Albania', 'ALL', 'L', 'Europe', 'sq-AL'],
  ['DZ', 'Algeria', 'DZD', 'د.ج', 'Middle East & North Africa', 'fr-DZ'],
  ['AD', 'Andorra', 'EUR', '€', 'Europe', 'ca-AD', 'Uses Euro (EUR)'],
  ['AO', 'Angola', 'AOA', 'Kz', 'Sub-Saharan Africa', 'pt-AO'],
  ['AG', 'Antigua and Barbuda', 'XCD', '$', 'Latin America & Caribbean', 'en-AG', 'East Caribbean Dollar'],
  ['AR', 'Argentina', 'ARS', '$', 'Latin America & Caribbean', 'es-AR'],
  ['AM', 'Armenia', 'AMD', '֏', 'Asia-Pacific', 'hy-AM'],
  ['AU', 'Australia', 'AUD', 'A$', 'Oceania', 'en-AU'],
  ['AT', 'Austria', 'EUR', '€', 'Europe', 'de-AT'],
  ['AZ', 'Azerbaijan', 'AZN', '₼', 'Asia-Pacific', 'az-AZ'],
  ['BS', 'Bahamas', 'BSD', '$', 'Latin America & Caribbean', 'en-BS'],
  ['BH', 'Bahrain', 'BHD', '.د.ب', 'Middle East & North Africa', 'en-BH'],
  ['BD', 'Bangladesh', 'BDT', '৳', 'South Asia', 'en-BD'],
  ['BB', 'Barbados', 'BBD', '$', 'Latin America & Caribbean', 'en-BB'],
  ['BY', 'Belarus', 'BYN', 'Br', 'Europe', 'be-BY'],
  ['BE', 'Belgium', 'EUR', '€', 'Europe', 'nl-BE'],
  ['BZ', 'Belize', 'BZD', '$', 'Latin America & Caribbean', 'en-BZ'],
  ['BJ', 'Benin', 'XOF', 'CFA', 'Sub-Saharan Africa', 'fr-BJ', 'West African CFA Franc'],
  ['BT', 'Bhutan', 'BTN', 'Nu.', 'South Asia', 'en-BT'],
  ['BO', 'Bolivia', 'BOB', 'Bs.', 'Latin America & Caribbean', 'es-BO'],
  ['BA', 'Bosnia and Herzegovina', 'BAM', 'KM', 'Europe', 'bs-BA'],
  ['BW', 'Botswana', 'BWP', 'P', 'Sub-Saharan Africa', 'en-BW'],
  ['BR', 'Brazil', 'BRL', 'R$', 'Latin America & Caribbean', 'pt-BR'],
  ['BN', 'Brunei', 'BND', 'B$', 'Asia-Pacific', 'ms-BN'],
  ['BG', 'Bulgaria', 'BGN', 'лв', 'Europe', 'bg-BG'],
  ['BF', 'Burkina Faso', 'XOF', 'CFA', 'Sub-Saharan Africa', 'fr-BF', 'West African CFA Franc'],
  ['BI', 'Burundi', 'BIF', 'FBu', 'Sub-Saharan Africa', 'fr-BI'],
  ['CV', 'Cabo Verde', 'CVE', '$', 'Sub-Saharan Africa', 'pt-CV'],
  ['KH', 'Cambodia', 'KHR', '៛', 'Asia-Pacific', 'km-KH'],
  ['CM', 'Cameroon', 'XAF', 'FCFA', 'Sub-Saharan Africa', 'fr-CM', 'Central African CFA Franc'],
  ['CA', 'Canada', 'CAD', 'CA$', 'North America', 'en-CA'],
  ['CF', 'Central African Republic', 'XAF', 'FCFA', 'Sub-Saharan Africa', 'fr-CF', 'Central African CFA Franc'],
  ['TD', 'Chad', 'XAF', 'FCFA', 'Sub-Saharan Africa', 'fr-TD', 'Central African CFA Franc'],
  ['CL', 'Chile', 'CLP', '$', 'Latin America & Caribbean', 'es-CL'],
  ['CN', 'China', 'CNY', '¥', 'Asia-Pacific', 'zh-CN'],
  ['CO', 'Colombia', 'COP', '$', 'Latin America & Caribbean', 'es-CO'],
  ['KM', 'Comoros', 'KMF', 'CF', 'Sub-Saharan Africa', 'fr-KM'],
  ['CG', 'Congo', 'XAF', 'FCFA', 'Sub-Saharan Africa', 'fr-CG', 'Central African CFA Franc'],
  ['CD', 'Congo (DRC)', 'CDF', 'FC', 'Sub-Saharan Africa', 'fr-CD'],
  ['CR', 'Costa Rica', 'CRC', '₡', 'Latin America & Caribbean', 'es-CR'],
  ['CI', 'Côte d’Ivoire', 'XOF', 'CFA', 'Sub-Saharan Africa', 'fr-CI', 'West African CFA Franc'],
  ['HR', 'Croatia', 'EUR', '€', 'Europe', 'hr-HR'],
  ['CU', 'Cuba', 'CUP', '$', 'Latin America & Caribbean', 'es-CU'],
  ['CY', 'Cyprus', 'EUR', '€', 'Europe', 'el-CY'],
  ['CZ', 'Czechia', 'CZK', 'Kč', 'Europe', 'cs-CZ'],
  ['DK', 'Denmark', 'DKK', 'kr', 'Europe', 'da-DK'],
  ['DJ', 'Djibouti', 'DJF', 'Fdj', 'Sub-Saharan Africa', 'fr-DJ'],
  ['DM', 'Dominica', 'XCD', '$', 'Latin America & Caribbean', 'en-DM', 'East Caribbean Dollar'],
  ['DO', 'Dominican Republic', 'DOP', 'RD$', 'Latin America & Caribbean', 'es-DO'],
  ['EC', 'Ecuador', 'USD', '$', 'Latin America & Caribbean', 'es-EC', 'Uses US Dollar (USD)'],
  ['EG', 'Egypt', 'EGP', 'E£', 'Middle East & North Africa', 'en-EG'],
  ['SV', 'El Salvador', 'USD', '$', 'Latin America & Caribbean', 'es-SV', 'Uses US Dollar (USD)'],
  ['GQ', 'Equatorial Guinea', 'XAF', 'FCFA', 'Sub-Saharan Africa', 'es-GQ', 'Central African CFA Franc'],
  ['ER', 'Eritrea', 'ERN', 'Nfk', 'Sub-Saharan Africa', 'en-ER'],
  ['EE', 'Estonia', 'EUR', '€', 'Europe', 'et-EE'],
  ['SZ', 'Eswatini', 'SZL', 'E', 'Sub-Saharan Africa', 'en-SZ'],
  ['ET', 'Ethiopia', 'ETB', 'Br', 'Sub-Saharan Africa', 'en-ET'],
  ['FJ', 'Fiji', 'FJD', 'FJ$', 'Oceania', 'en-FJ'],
  ['FI', 'Finland', 'EUR', '€', 'Europe', 'fi-FI'],
  ['FR', 'France', 'EUR', '€', 'Europe', 'fr-FR'],
  ['GA', 'Gabon', 'XAF', 'FCFA', 'Sub-Saharan Africa', 'fr-GA', 'Central African CFA Franc'],
  ['GM', 'Gambia', 'GMD', 'D', 'Sub-Saharan Africa', 'en-GM'],
  ['GE', 'Georgia', 'GEL', '₾', 'Asia-Pacific', 'ka-GE'],
  ['DE', 'Germany', 'EUR', '€', 'Europe', 'de-DE'],
  ['GH', 'Ghana', 'GHS', '₵', 'Sub-Saharan Africa', 'en-GH'],
  ['GR', 'Greece', 'EUR', '€', 'Europe', 'el-GR'],
  ['GD', 'Grenada', 'XCD', '$', 'Latin America & Caribbean', 'en-GD', 'East Caribbean Dollar'],
  ['GT', 'Guatemala', 'GTQ', 'Q', 'Latin America & Caribbean', 'es-GT'],
  ['GN', 'Guinea', 'GNF', 'FG', 'Sub-Saharan Africa', 'fr-GN'],
  ['GW', 'Guinea-Bissau', 'XOF', 'CFA', 'Sub-Saharan Africa', 'pt-GW', 'West African CFA Franc'],
  ['GY', 'Guyana', 'GYD', '$', 'Latin America & Caribbean', 'en-GY'],
  ['HT', 'Haiti', 'HTG', 'G', 'Latin America & Caribbean', 'fr-HT'],
  ['HN', 'Honduras', 'HNL', 'L', 'Latin America & Caribbean', 'es-HN'],
  ['HK', 'Hong Kong', 'HKD', 'HK$', 'Asia-Pacific', 'en-HK'],
  ['HU', 'Hungary', 'HUF', 'Ft', 'Europe', 'hu-HU'],
  ['IS', 'Iceland', 'ISK', 'kr', 'Europe', 'is-IS'],
  ['IN', 'India', 'INR', '₹', 'South Asia', 'en-IN'],
  ['ID', 'Indonesia', 'IDR', 'Rp', 'Asia-Pacific', 'id-ID'],
  ['IR', 'Iran', 'IRR', '﷼', 'Middle East & North Africa', 'fa-IR'],
  ['IQ', 'Iraq', 'IQD', 'ع.د', 'Middle East & North Africa', 'ar-IQ'],
  ['IE', 'Ireland', 'EUR', '€', 'Europe', 'en-IE'],
  ['IL', 'Israel', 'ILS', '₪', 'Middle East & North Africa', 'he-IL'],
  ['IT', 'Italy', 'EUR', '€', 'Europe', 'it-IT'],
  ['JM', 'Jamaica', 'JMD', 'J$', 'Latin America & Caribbean', 'en-JM'],
  ['JP', 'Japan', 'JPY', '¥', 'Asia-Pacific', 'ja-JP'],
  ['JO', 'Jordan', 'JOD', 'JD', 'Middle East & North Africa', 'en-JO'],
  ['KZ', 'Kazakhstan', 'KZT', '₸', 'Asia-Pacific', 'kk-KZ'],
  ['KE', 'Kenya', 'KES', 'KSh', 'Sub-Saharan Africa', 'en-KE'],
  ['KI', 'Kiribati', 'AUD', 'A$', 'Oceania', 'en-KI', 'Uses Australian Dollar (AUD)'],
  ['KW', 'Kuwait', 'KWD', 'KD', 'Middle East & North Africa', 'en-KW'],
  ['KG', 'Kyrgyzstan', 'KGS', 'сом', 'Asia-Pacific', 'ky-KG'],
  ['LA', 'Laos', 'LAK', '₭', 'Asia-Pacific', 'lo-LA'],
  ['LV', 'Latvia', 'EUR', '€', 'Europe', 'lv-LV'],
  ['LB', 'Lebanon', 'LBP', 'L£', 'Middle East & North Africa', 'en-LB'],
  ['LS', 'Lesotho', 'LSL', 'L', 'Sub-Saharan Africa', 'en-LS'],
  ['LR', 'Liberia', 'LRD', '$', 'Sub-Saharan Africa', 'en-LR'],
  ['LY', 'Libya', 'LYD', 'LD', 'Middle East & North Africa', 'ar-LY'],
  ['LI', 'Liechtenstein', 'CHF', 'CHF', 'Europe', 'de-LI', 'Uses Swiss Franc (CHF)'],
  ['LT', 'Lithuania', 'EUR', '€', 'Europe', 'lt-LT'],
  ['LU', 'Luxembourg', 'EUR', '€', 'Europe', 'fr-LU'],
  ['MO', 'Macao', 'MOP', 'MOP$', 'Asia-Pacific', 'zh-MO'],
  ['MG', 'Madagascar', 'MGA', 'Ar', 'Sub-Saharan Africa', 'fr-MG'],
  ['MW', 'Malawi', 'MWK', 'MK', 'Sub-Saharan Africa', 'en-MW'],
  ['MY', 'Malaysia', 'MYR', 'RM', 'Asia-Pacific', 'ms-MY'],
  ['MV', 'Maldives', 'MVR', 'Rf', 'South Asia', 'en-MV'],
  ['ML', 'Mali', 'XOF', 'CFA', 'Sub-Saharan Africa', 'fr-ML', 'West African CFA Franc'],
  ['MT', 'Malta', 'EUR', '€', 'Europe', 'en-MT'],
  ['MH', 'Marshall Islands', 'USD', '$', 'Oceania', 'en-MH', 'Uses US Dollar (USD)'],
  ['MR', 'Mauritania', 'MRU', 'UM', 'Sub-Saharan Africa', 'fr-MR'],
  ['MU', 'Mauritius', 'MUR', '₨', 'Sub-Saharan Africa', 'en-MU'],
  ['MX', 'Mexico', 'MXN', 'MX$', 'North America', 'es-MX'],
  ['FM', 'Micronesia', 'USD', '$', 'Oceania', 'en-FM', 'Uses US Dollar (USD)'],
  ['MD', 'Moldova', 'MDL', 'L', 'Europe', 'ro-MD'],
  ['MC', 'Monaco', 'EUR', '€', 'Europe', 'fr-MC', 'Uses Euro (EUR)'],
  ['MN', 'Mongolia', 'MNT', '₮', 'Asia-Pacific', 'mn-MN'],
  ['ME', 'Montenegro', 'EUR', '€', 'Europe', 'sr-ME', 'Uses Euro (EUR)'],
  ['MA', 'Morocco', 'MAD', 'MAD', 'Middle East & North Africa', 'fr-MA'],
  ['MZ', 'Mozambique', 'MZN', 'MT', 'Sub-Saharan Africa', 'pt-MZ'],
  ['MM', 'Myanmar', 'MMK', 'K', 'Asia-Pacific', 'my-MM'],
  ['NA', 'Namibia', 'NAD', 'N$', 'Sub-Saharan Africa', 'en-NA'],
  ['NR', 'Nauru', 'AUD', 'A$', 'Oceania', 'en-NR', 'Uses Australian Dollar (AUD)'],
  ['NP', 'Nepal', 'NPR', 'रू', 'South Asia', 'en-NP'],
  ['NL', 'Netherlands', 'EUR', '€', 'Europe', 'nl-NL'],
  ['NZ', 'New Zealand', 'NZD', 'NZ$', 'Oceania', 'en-NZ'],
  ['NI', 'Nicaragua', 'NIO', 'C$', 'Latin America & Caribbean', 'es-NI'],
  ['NE', 'Niger', 'XOF', 'CFA', 'Sub-Saharan Africa', 'fr-NE', 'West African CFA Franc'],
  ['NG', 'Nigeria', 'NGN', '₦', 'Sub-Saharan Africa', 'en-NG'],
  ['MK', 'North Macedonia', 'MKD', 'ден', 'Europe', 'mk-MK'],
  ['NO', 'Norway', 'NOK', 'kr', 'Europe', 'nb-NO'],
  ['OM', 'Oman', 'OMR', 'OMR', 'Middle East & North Africa', 'en-OM'],
  ['PK', 'Pakistan', 'PKR', 'Rs', 'South Asia', 'en-PK'],
  ['PW', 'Palau', 'USD', '$', 'Oceania', 'en-PW', 'Uses US Dollar (USD)'],
  ['PS', 'Palestine', 'ILS', '₪', 'Middle East & North Africa', 'ar-PS', 'Uses Israeli Shekel / JOD'],
  ['PA', 'Panama', 'PAB', 'B/.', 'Latin America & Caribbean', 'es-PA', 'Balboa pegged 1:1 to USD'],
  ['PG', 'Papua New Guinea', 'PGK', 'K', 'Oceania', 'en-PG'],
  ['PY', 'Paraguay', 'PYG', '₲', 'Latin America & Caribbean', 'es-PY'],
  ['PE', 'Peru', 'PEN', 'S/', 'Latin America & Caribbean', 'es-PE'],
  ['PH', 'Philippines', 'PHP', '₱', 'Asia-Pacific', 'en-PH'],
  ['PL', 'Poland', 'PLN', 'zł', 'Europe', 'pl-PL'],
  ['PT', 'Portugal', 'EUR', '€', 'Europe', 'pt-PT'],
  ['PR', 'Puerto Rico', 'USD', '$', 'Latin America & Caribbean', 'es-PR', 'Uses US Dollar (USD)'],
  ['QA', 'Qatar', 'QAR', 'QAR', 'Middle East & North Africa', 'en-QA'],
  ['RO', 'Romania', 'RON', 'lei', 'Europe', 'ro-RO'],
  ['RU', 'Russia', 'RUB', '₽', 'Europe', 'ru-RU'],
  ['RW', 'Rwanda', 'RWF', 'FRw', 'Sub-Saharan Africa', 'en-RW'],
  ['KN', 'Saint Kitts and Nevis', 'XCD', '$', 'Latin America & Caribbean', 'en-KN', 'East Caribbean Dollar'],
  ['LC', 'Saint Lucia', 'XCD', '$', 'Latin America & Caribbean', 'en-LC', 'East Caribbean Dollar'],
  ['VC', 'Saint Vincent and the Grenadines', 'XCD', '$', 'Latin America & Caribbean', 'en-VC', 'East Caribbean Dollar'],
  ['WS', 'Samoa', 'WST', 'WS$', 'Oceania', 'en-WS'],
  ['SM', 'San Marino', 'EUR', '€', 'Europe', 'it-SM', 'Uses Euro (EUR)'],
  ['ST', 'São Tomé and Príncipe', 'STN', 'Db', 'Sub-Saharan Africa', 'pt-ST'],
  ['SA', 'Saudi Arabia', 'SAR', 'SAR', 'Middle East & North Africa', 'en-SA'],
  ['SN', 'Senegal', 'XOF', 'CFA', 'Sub-Saharan Africa', 'fr-SN', 'West African CFA Franc'],
  ['RS', 'Serbia', 'RSD', 'din.', 'Europe', 'sr-RS'],
  ['SC', 'Seychelles', 'SCR', '₨', 'Sub-Saharan Africa', 'en-SC'],
  ['SL', 'Sierra Leone', 'SLE', 'Le', 'Sub-Saharan Africa', 'en-SL'],
  ['SG', 'Singapore', 'SGD', 'S$', 'Asia-Pacific', 'en-SG'],
  ['SK', 'Slovakia', 'EUR', '€', 'Europe', 'sk-SK'],
  ['SI', 'Slovenia', 'EUR', '€', 'Europe', 'sl-SI'],
  ['SB', 'Solomon Islands', 'SBD', 'SI$', 'Oceania', 'en-SB'],
  ['SO', 'Somalia', 'SOS', 'Sh', 'Sub-Saharan Africa', 'so-SO'],
  ['ZA', 'South Africa', 'ZAR', 'R', 'Sub-Saharan Africa', 'en-ZA'],
  ['KR', 'South Korea', 'KRW', '₩', 'Asia-Pacific', 'ko-KR'],
  ['SS', 'South Sudan', 'SSP', '£', 'Sub-Saharan Africa', 'en-SS'],
  ['ES', 'Spain', 'EUR', '€', 'Europe', 'es-ES'],
  ['LK', 'Sri Lanka', 'LKR', 'Rs', 'South Asia', 'en-LK'],
  ['SD', 'Sudan', 'SDG', '£', 'Middle East & North Africa', 'ar-SD'],
  ['SR', 'Suriname', 'SRD', '$', 'Latin America & Caribbean', 'nl-SR'],
  ['SE', 'Sweden', 'SEK', 'kr', 'Europe', 'sv-SE'],
  ['CH', 'Switzerland', 'CHF', 'CHF', 'Europe', 'de-CH'],
  ['SY', 'Syria', 'SYP', '£', 'Middle East & North Africa', 'ar-SY'],
  ['TW', 'Taiwan', 'TWD', 'NT$', 'Asia-Pacific', 'zh-TW'],
  ['TJ', 'Tajikistan', 'TJS', 'SM', 'Asia-Pacific', 'tg-TJ'],
  ['TZ', 'Tanzania', 'TZS', 'TSh', 'Sub-Saharan Africa', 'en-TZ'],
  ['TH', 'Thailand', 'THB', '฿', 'Asia-Pacific', 'th-TH'],
  ['TL', 'Timor-Leste', 'USD', '$', 'Asia-Pacific', 'pt-TL', 'Uses US Dollar (USD)'],
  ['TG', 'Togo', 'XOF', 'CFA', 'Sub-Saharan Africa', 'fr-TG', 'West African CFA Franc'],
  ['TO', 'Tonga', 'TOP', 'T$', 'Oceania', 'en-TO'],
  ['TT', 'Trinidad and Tobago', 'TTD', 'TT$', 'Latin America & Caribbean', 'en-TT'],
  ['TN', 'Tunisia', 'TND', 'DT', 'Middle East & North Africa', 'fr-TN'],
  ['TR', 'Turkey', 'TRY', '₺', 'Middle East & North Africa', 'tr-TR'],
  ['TM', 'Turkmenistan', 'TMT', 'm', 'Asia-Pacific', 'tk-TM'],
  ['TV', 'Tuvalu', 'AUD', 'A$', 'Oceania', 'en-TV', 'Uses Australian Dollar (AUD)'],
  ['UG', 'Uganda', 'UGX', 'USh', 'Sub-Saharan Africa', 'en-UG'],
  ['UA', 'Ukraine', 'UAH', '₴', 'Europe', 'uk-UA'],
  ['AE', 'United Arab Emirates', 'AED', 'AED', 'Middle East & North Africa', 'en-AE'],
  ['GB', 'United Kingdom', 'GBP', '£', 'Europe', 'en-GB'],
  ['US', 'United States', 'USD', '$', 'North America', 'en-US'],
  ['UY', 'Uruguay', 'UYU', '$U', 'Latin America & Caribbean', 'es-UY'],
  ['UZ', 'Uzbekistan', 'UZS', 'soʻm', 'Asia-Pacific', 'uz-UZ'],
  ['VU', 'Vanuatu', 'VUV', 'VT', 'Oceania', 'en-VU'],
  ['VA', 'Vatican City', 'EUR', '€', 'Europe', 'it-VA', 'Uses Euro (EUR)'],
  ['VE', 'Venezuela', 'VES', 'Bs.S', 'Latin America & Caribbean', 'es-VE'],
  ['VN', 'Vietnam', 'VND', '₫', 'Asia-Pacific', 'vi-VN'],
  ['YE', 'Yemen', 'YER', '﷼', 'Middle East & North Africa', 'ar-YE'],
  ['ZM', 'Zambia', 'ZMW', 'ZK', 'Sub-Saharan Africa', 'en-ZM'],
  ['ZW', 'Zimbabwe', 'ZiG', 'ZiG', 'Sub-Saharan Africa', 'en-ZW'],
];

export const GLOBAL_COUNTRIES: GlobalCountry[] = RAW_GLOBAL_COUNTRIES.map(
  ([code, name, currencyCode, currencySymbol, region, locale, currencyNote]) => ({
    code,
    name,
    currencyCode,
    currencySymbol,
    region,
    locale,
    flag: countryCodeToFlag(code),
    currencyNote,
  })
);

export const GLOBAL_COUNTRY_BY_CODE: Record<string, GlobalCountry> = Object.fromEntries(
  GLOBAL_COUNTRIES.map((c) => [c.code, c])
);

/** Neutral worldwide default — never tied to owner nationality */
export const NEUTRAL_DEFAULT_COUNTRY_CODE = 'US';

/** Popular quick-access markets shown at top of searchable selector (users can still pick any of 196 countries) */
export const PINNED_GLOBAL_CODES = [
  'US',
  'GB',
  'DE',
  'FR',
  'CA',
  'AU',
  'JP',
  'KR',
  'SG',
  'IN',
  'BD',
  'PK',
  'AE',
  'SA',
  'QA',
  'BR',
  'TR',
  'ZA',
  'CH',
  'MY',
];

export const UNIQUE_CURRENCIES: { code: string; symbol: string; sampleCountry: string }[] = Array.from(
  new Map(
    GLOBAL_COUNTRIES.map((c) => [
      c.currencyCode,
      { code: c.currencyCode, symbol: c.currencySymbol, sampleCountry: c.name },
    ])
  ).values()
).sort((a, b) => a.code.localeCompare(b.code));

export function isValidIsoCountry(code: string | null | undefined): boolean {
  if (!code) return false;
  return Boolean(GLOBAL_COUNTRY_BY_CODE[code.toUpperCase()]);
}
