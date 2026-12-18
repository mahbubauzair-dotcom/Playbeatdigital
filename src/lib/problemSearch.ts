import { GAMING_CATALOG, GAMING_CATEGORIES } from '../data/gamingCatalog.ts';
import { ALL_MARKETPLACE_SEED } from '../data/marketplaceSeed.ts';
import { TOOLS_REGISTRY } from '../data/toolsRegistry.ts';

export type SearchResultKind = 'tool' | 'gaming' | 'ai' | 'subscription' | 'product';

export interface ProblemSearchResult {
  id: string;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  href: string;
  badgeLabel: string;
  iconName?: string;
  score: number;
}

const INTENT_BOOSTS: { keywords: string[]; slugs: string[] }[] = [
  { keywords: ['reduce', 'shrink', 'smaller', 'kb', '200kb', '100kb', 'compress pdf'], slugs: ['compress-pdf'] },
  { keywords: ['50kb', '20kb', 'photo size', 'picture size', 'signature size', 'compress photo', 'compress image'], slugs: ['compress-image'] },
  { keywords: ['join pdf', 'combine pdf', 'merge'], slugs: ['merge-pdf'] },
  { keywords: ['split', 'extract page', 'cut pdf', 'separate pdf'], slugs: ['split-pdf'] },
  { keywords: ['passport', '35x45', '2x2', 'visa photo', 'id photo'], slugs: ['passport-photo-maker'] },
  { keywords: ['jpg to pdf', 'photo to pdf', 'image to pdf', 'png to pdf'], slugs: ['jpg-to-pdf'] },
  { keywords: ['resize', 'dimension', 'width', 'height', 'pixel'], slugs: ['resize-image'] },
  { keywords: ['qr', 'wifi qr', 'barcode'], slugs: ['qr-code-generator'] },
  { keywords: ['age', 'dob', 'date of birth', 'cutoff', 'birthday'], slugs: ['age-calculator'] },
  { keywords: ['word', 'character', 'essay', 'reading time'], slugs: ['word-counter'] },
  { keywords: ['urdu', 'nastaliq', 'phonetic', 'type urdu'], slugs: ['urdu-keyboard'] },
  { keywords: ['invoice', 'bill', 'receipt', 'vat', 'freelance'], slugs: ['invoice-generator'] },
  { keywords: ['percent', '%', 'discount', 'ratio', 'grade', 'marks'], slugs: ['percentage-calculator'] },
  { keywords: ['password', 'secure', 'strong', 'random pass'], slugs: ['password-generator'] },
  { keywords: ['unit', 'kg', 'lbs', 'miles', 'km', 'celsius', 'fahrenheit', 'gb', 'mb'], slugs: ['unit-converter'] },
  { keywords: ['currency', 'fx', 'exchange rate', 'usd', 'eur', 'gbp', 'bdt', 'pkr', 'aed', 'inr', 'jpy'], slugs: ['currency-converter'] },
  { keywords: ['json', 'beautify', 'minify', 'lint json'], slugs: ['json-formatter'] },
  { keywords: ['base64', 'encode', 'decode'], slugs: ['base64-tool'] },
  { keywords: ['uuid', 'guid', 'random id'], slugs: ['uuid-generator'] },
  { keywords: ['diff', 'compare text', 'code diff'], slugs: ['text-diff'] },
];

export const POPULAR_SEARCH_PROMPTS = [
  'reduce my pdf to 200kb',
  'photo to 50kb',
  'invoice generator',
  'strong password',
  'minecraft pc',
  'free fire diamonds',
  'json formatter',
  'currency converter',
];

function scoreTextMatch(haystack: string, query: string, tokens: string[]): number {
  const lower = haystack.toLowerCase();
  if (lower === query) return 100;
  if (lower.startsWith(query)) return 75;
  if (lower.includes(query)) return 55;
  let score = 0;
  for (const tok of tokens) {
    if (tok.length < 2) continue;
    if (lower.includes(tok)) score += 14;
  }
  return score;
}

export function searchProblemIndex(rawQuery: string, limit = 12): ProblemSearchResult[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];
  const tokens = query.split(/\s+/).filter(Boolean);

  const boostedSlugs = new Set<string>();
  for (const intent of INTENT_BOOSTS) {
    if (intent.keywords.some((kw) => query.includes(kw))) {
      for (const s of intent.slugs) boostedSlugs.add(s);
    }
  }

  const results: ProblemSearchResult[] = [];

  for (const tool of TOOLS_REGISTRY) {
    const aliasText = tool.searchAliases.join(' ');
    const baseScore = Math.max(
      scoreTextMatch(tool.name, query, tokens) * 1.4,
      scoreTextMatch(aliasText, query, tokens) * 1.15,
      scoreTextMatch(`${tool.category} ${tool.shortDescription}`, query, tokens)
    );
    const boost = boostedSlugs.has(tool.slug) ? 65 : 0;
    const total = Math.round(baseScore + boost);
    if (total > 12) {
      results.push({
        id: `tool-${tool.slug}`,
        kind: 'tool',
        title: tool.name,
        subtitle: tool.shortDescription,
        href: `/${tool.slug}/`,
        badgeLabel: tool.category,
        iconName: tool.iconName,
        score: total,
      });
    }
  }

  for (const cat of GAMING_CATEGORIES) {
    const score = scoreTextMatch(`${cat.label} ${cat.title} ${cat.description}`, query, tokens);
    if (score > 16) {
      results.push({
        id: `gcat-${cat.slug}`,
        kind: 'gaming',
        title: cat.label,
        subtitle: cat.description,
        href: cat.path,
        badgeLabel: 'Gaming',
        score,
      });
    }
  }

  for (const item of GAMING_CATALOG) {
    const score = Math.max(
      scoreTextMatch(item.title, query, tokens) * 1.25,
      scoreTextMatch(
        `${item.publisher} ${item.platforms.join(' ')} ${item.tags.join(' ')} ${item.shortDescription}`,
        query,
        tokens
      )
    );
    if (score > 18) {
      const targetCat = item.categoryRoutes[1] || item.categoryRoutes[0] || 'gaming';
      const href = targetCat === 'gaming' ? '/gaming/' : `/gaming/${targetCat}/`;
      results.push({
        id: `game-${item.id}`,
        kind: 'gaming',
        title: item.title,
        subtitle: `${item.publisher} · ${item.platforms.slice(0, 3).join(', ')}`,
        href,
        badgeLabel: item.section === 'topup' ? 'Top-Up' : item.section === 'gift_card' ? 'Gift Card' : 'Gaming',
        score: Math.round(score),
      });
    }
  }

  for (const m of ALL_MARKETPLACE_SEED) {
    if (m.status !== 'published') continue;
    const score = Math.max(
      scoreTextMatch(m.name, query, tokens) * 1.2,
      scoreTextMatch(`${m.primaryCategory} ${m.shortDescription} ${m.filterTags.join(' ')}`, query, tokens)
    );
    if (score > 18) {
      const kind: SearchResultKind =
        m.itemType === 'ai_tool'
          ? 'ai'
          : m.itemType === 'ott_provider'
            ? 'subscription'
            : 'product';
      const href =
        kind === 'ai'
          ? '/ai-tools/'
          : kind === 'subscription'
            ? '/ott-subscriptions/'
            : '/digital-products/';
      results.push({
        id: `mp-${m.id}`,
        kind,
        title: m.name,
        subtitle: m.shortDescription,
        href,
        badgeLabel:
          kind === 'ai' ? 'AI Tool' : kind === 'subscription' ? 'Subscription' : 'Digital Product',
        score: Math.round(score),
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
