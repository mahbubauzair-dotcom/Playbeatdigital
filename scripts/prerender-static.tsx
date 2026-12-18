import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import App from '../src/App';
import { buildCanonicalUrl, siteConfig } from '../src/config/siteConfig';
import { BLOG_ARTICLES } from '../src/data/blogRegistry';
import { SUPPORTED_COUNTRIES } from '../src/data/countries';
import { GAMING_CATEGORIES } from '../src/data/gamingCatalog';
import { TOOLS_REGISTRY } from '../src/data/toolsRegistry';

interface RouteMeta {
  routePath: string;
  title: string;
  description: string;
  includeInSitemap: boolean;
  lastmod?: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildRoutesList(): RouteMeta[] {
  const routes: RouteMeta[] = [
    {
      routePath: '/',
      title: 'PlayBeat Tools – Free Online PDF, Photo & Form Utilities',
      description:
        'Free browser-based tools to compress photos to 50KB, resize passport pictures, merge and reduce PDFs, calculate age, count words, make QR codes and type Urdu.',
      includeInSitemap: true,
      lastmod: '2026-12-18',
    },
    {
      routePath: '/ai-tools/',
      title: 'AI Tools Directory – Chatbots, Image, Video, Voice & Research | PlayBeat Digital',
      description:
        'Explore official AI chatbots, research assistants, image and video generators, voice platforms, and productivity tools with country context for BD, PK, UAE, QA, and SA.',
      includeInSitemap: true,
      lastmod: '2026-12-18',
    },
    {
      routePath: '/ott-subscriptions/',
      title: 'Official OTT Subscription Discovery – Netflix, OSN+, STARZPLAY, Chorki & More',
      description:
        'Discover official OTT streaming platforms across Bangladesh, Pakistan, UAE, Qatar, and Saudi Arabia. Verified country-by-country discovery with zero unauthorized streams.',
      includeInSitemap: true,
      lastmod: '2026-12-18',
    },
    {
      routePath: '/digital-products/',
      title: 'Digital Products Store – CV Templates, AI Prompt Packs & Study Guides',
      description:
        'Practical CV kits, cover letter packs, social media templates, AI prompt libraries, productivity spreadsheets, and application guides prepared for BDT, PKR, AED, QAR, and SAR markets.',
      includeInSitemap: true,
      lastmod: '2026-12-18',
    },
  ];

  for (const gcat of GAMING_CATEGORIES) {
    routes.push({
      routePath: gcat.path,
      title: `${gcat.title} | PlayBeat Digital`,
      description: gcat.description,
      includeInSitemap: true,
      lastmod: '2026-12-18',
    });
  }

  for (const country of SUPPORTED_COUNTRIES) {
    routes.push({
      routePath: `/${country.slug}/`,
      title: country.seoTitle,
      description: country.seoDescription,
      includeInSitemap: true,
      lastmod: '2026-12-18',
    });
  }

  for (const tool of TOOLS_REGISTRY) {
    const isNewTool = [
      'split-pdf',
      'invoice-generator',
      'percentage-calculator',
      'password-generator',
      'unit-converter',
      'currency-converter',
      'json-formatter',
      'base64-tool',
      'uuid-generator',
      'text-diff',
    ].includes(tool.slug);
    routes.push({
      routePath: `/${tool.slug}/`,
      title: tool.title,
      description: tool.metaDescription,
      includeInSitemap: true,
      lastmod: isNewTool ? '2026-12-18' : '2026-11-01',
    });
  }

  routes.push({
    routePath: '/blog/',
    title: 'Application & File Preparation Guides – PlayBeat Tools Blog',
    description:
      'Practical step-by-step guides on preparing photos, signatures, and PDF documents for online application forms in Pakistan and India.',
    includeInSitemap: true,
    lastmod: '2026-11-01',
  });

  for (const article of BLOG_ARTICLES) {
    routes.push({
      routePath: `/blog/${article.slug}/`,
      title: article.metaTitle,
      description: article.metaDescription,
      includeInSitemap: true,
      lastmod: article.updatedDate || article.publishedDate || '2026-11-01',
    });
  }

  routes.push(
    {
      routePath: '/about/',
      title: 'About PlayBeat Tools – Free Browser Utilities',
      description:
        'Learn about PlayBeat Tools (playbeatdigital.store), a free browser-based utility website built for students, job seekers, and online form applicants.',
      includeInSitemap: true,
      lastmod: '2026-11-01',
    },
    {
      routePath: '/contact/',
      title: 'Contact PlayBeat Tools – Feedback & Bug Reports',
      description:
        'Get in touch with PlayBeat Tools regarding tool feedback, browser compatibility reports, or general questions.',
      includeInSitemap: true,
      lastmod: '2026-11-01',
    },
    {
      routePath: '/privacy-policy/',
      title: 'Privacy Policy – PlayBeat Tools',
      description:
        'Read how PlayBeat Tools handles local browser file processing, hosting logs, optional analytics consent, local preferences, and future advertising.',
      includeInSitemap: true,
      lastmod: '2026-11-01',
    },
    {
      routePath: '/terms/',
      title: 'Terms of Use – PlayBeat Tools',
      description:
        'Review the Terms of Use for PlayBeat Tools (playbeatdigital.store), covering acceptable use, service limitations, and user responsibilities.',
      includeInSitemap: true,
      lastmod: '2026-11-01',
    },
    {
      routePath: '/disclaimer/',
      title: 'Disclaimer – PlayBeat Tools',
      description:
        'Important disclaimers regarding government portal affiliation, file compression trade-offs, passport photo rules, and age calculation conventions.',
      includeInSitemap: true,
      lastmod: '2026-11-01',
    },
    {
      routePath: '/affiliate-disclosure/',
      title: 'Affiliate Disclosure – PlayBeat Digital',
      description:
        'How PlayBeat Digital handles official affiliate links, sponsored placements, and outbound click attribution honestly.',
      includeInSitemap: true,
      lastmod: '2026-12-18',
    },
    {
      routePath: '/subscription-disclaimer/',
      title: 'Subscription Disclaimer – PlayBeat Digital',
      description:
        'Important notices regarding OTT availability, pricing verification, official billing, and zero unauthorized streams or shared accounts.',
      includeInSitemap: true,
      lastmod: '2026-12-18',
    },
    {
      routePath: '/digital-products-policy/',
      title: 'Digital Products Policy – PlayBeat Digital',
      description:
        'Protected delivery, licensing terms, and payment verification requirements for PlayBeat Digital templates and guides.',
      includeInSitemap: true,
      lastmod: '2026-12-18',
    },
    {
      routePath: '/refund-policy/',
      title: 'Refund Policy – PlayBeat Digital',
      description:
        'Refund policy for third-party subscriptions and PlayBeat Digital products.',
      includeInSitemap: true,
      lastmod: '2026-12-18',
    },
    {
      routePath: '/copyright-notice/',
      title: 'Copyright & Trademark Notice – PlayBeat Digital',
      description:
        'Trademark attribution and intellectual property notice for third-party brands listed on PlayBeat Digital.',
      includeInSitemap: true,
      lastmod: '2026-12-18',
    },
    {
      routePath: '/admin/',
      title: 'Admin Portal – PlayBeat Tools',
      description:
        'Administrative portal for PlayBeat Tools settings, tool content, SEO metadata, and publishing pipeline.',
      includeInSitemap: false,
    }
  );

  return routes;
}

function injectRouteHtml(templateHtml: string, route: RouteMeta, appHtml: string): string {
  const canonicalUrl = buildCanonicalUrl(route.routePath);
  const safeTitle = escapeHtml(route.title);
  const safeDesc = escapeHtml(route.description);
  const safeCanonical = escapeHtml(canonicalUrl);

  let html = templateHtml;
  html = html.replace(/<title>.*?<\/title>/s, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta name="description" content=".*?"\s*\/?>/,
    `<meta name="description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<link rel="canonical" href=".*?"\s*\/?>/,
    `<link rel="canonical" href="${safeCanonical}" />`
  );
  html = html.replace(
    /<meta property="og:title" content=".*?"\s*\/?>/,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta property="og:description" content=".*?"\s*\/?>/,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta property="og:url" content=".*?"\s*\/?>/,
    `<meta property="og:url" content="${safeCanonical}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content=".*?"\s*\/?>/,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content=".*?"\s*\/?>/,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );

  if (!route.includeInSitemap) {
    html = html.replace(
      '</head>',
      '    <meta name="robots" content="noindex, nofollow" />\n  </head>'
    );
  }

  // Emit hreflang alternates on regional landing pages
  const isRegional = SUPPORTED_COUNTRIES.some((c) => `/${c.slug}/` === route.routePath);
  if (isRegional) {
    const hreflangLinks = SUPPORTED_COUNTRIES.map(
      (c) =>
        `    <link rel="alternate" hreflang="en-${c.code}" href="${escapeHtml(buildCanonicalUrl(`/${c.slug}/`))}" />`
    )
      .concat(
        `    <link rel="alternate" hreflang="x-default" href="${escapeHtml(buildCanonicalUrl('/'))}" />`
      )
      .join('\n');
    html = html.replace('</head>', `${hreflangLinks}\n  </head>`);
  }

  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  return html;
}

function main() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const outDir = path.resolve(process.cwd(), 'out');
  const publicDir = path.resolve(process.cwd(), 'public');
  const templatePath = path.join(distDir, 'index.html');

  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf-8');
  const routes = buildRoutesList();

  for (const route of routes) {
    const renderedApp = renderToString(<App initialPath={route.routePath} />);
    const fullHtml = injectRouteHtml(templateHtml, route, renderedApp);

    const targetDir =
      route.routePath === '/'
        ? distDir
        : path.join(distDir, route.routePath.replace(/^\/+|\/+$/g, ''));

    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), fullHtml, 'utf-8');
  }

  // Generate custom 404.html
  const notFoundApp = renderToString(<App initialPath="/404/" />);
  const notFoundHtml = injectRouteHtml(
    templateHtml,
    {
      routePath: '/404/',
      title: 'Page Not Found (404) – PlayBeat Tools',
      description:
        'The requested page could not be found on PlayBeat Tools. Explore our 10 free browser-based PDF, image, and utility tools.',
      includeInSitemap: false,
    },
    notFoundApp
  );
  fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf-8');

  // Generate sitemap.xml (all 52 canonical public indexable URLs with accurate lastmod)
  const sitemapUrls = routes
    .filter((r) => r.includeInSitemap)
    .map((r) => {
      const loc = buildCanonicalUrl(r.routePath);
      const mod = r.lastmod || '2026-11-01';
      return `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${mod}</lastmod>\n  </url>`;
    })
    .join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

  // Generate sitemap_index.xml (valid XML sitemap index referencing sitemap.xml for Google Search Console)
  const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>${siteConfig.siteUrl}/sitemap.xml</loc>\n    <lastmod>2026-12-18</lastmod>\n  </sitemap>\n</sitemapindex>\n`;
  fs.writeFileSync(path.join(distDir, 'sitemap_index.xml'), sitemapIndexXml, 'utf-8');

  // Generate robots.txt referencing both the sitemap index and sitemap entry point
  const robotsTxt = `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${siteConfig.siteUrl}/sitemap_index.xml\nSitemap: ${siteConfig.siteUrl}/sitemap.xml\n`;
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');

  // Write copies to public/ for repository tracking
  if (fs.existsSync(publicDir)) {
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf-8');
    fs.writeFileSync(path.join(publicDir, 'sitemap_index.xml'), sitemapIndexXml, 'utf-8');
    fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf-8');
  }

  // Copy dist/ to out/ so Vercel static outputDirectory `out` is 100% ready
  if (fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  fs.cpSync(distDir, outDir, { recursive: true });

  console.log(
    `[prerender-static] Exported ${routes.length} static routes + 404.html + sitemap.xml + sitemap_index.xml + robots.txt to dist/ and out/`
  );
}

main();
