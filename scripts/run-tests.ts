import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';
import { PDFDocument } from 'pdf-lib';
import { calculateAge, isLeapYear } from '../src/lib/ageCalculator';
import { analyzeText } from '../src/lib/wordCounter';
import { buildQrPayload, checkQrContrast, escapeWifiField } from '../src/lib/qrPayload';
import { backspaceAtSelection, insertAtSelection, PHONETIC_MAP } from '../src/lib/urduKeyboardMap';
import {
  calculateSheetLayout,
  getPassportOutputPixels,
  inchesToPdfPoints,
  inchesToPixels300Dpi,
  mmToPdfPoints,
  mmToPixels300Dpi,
} from '../src/lib/imageProcessing';
import { TOOLS_REGISTRY } from '../src/data/toolsRegistry';

async function runAllTests() {
  let passedAssertions = 0;
  console.log('Running PlayBeat Tools automated verification suite...\n');

  // 1. Age Calculator Tests (Leap years, Feb 29 birthdays, month-ends, future birth dates, invalid inputs)
  {
    assert.equal(isLeapYear(2024), true);
    assert.equal(isLeapYear(2025), false);
    assert.equal(isLeapYear(2000), true);
    assert.equal(isLeapYear(1900), false);
    passedAssertions += 4;

    // Standard exact age
    const res1 = calculateAge('2000-05-15', '2026-05-15');
    assert.equal(res1.valid, true);
    assert.equal(res1.years, 26);
    assert.equal(res1.months, 0);
    assert.equal(res1.days, 0);
    assert.equal(res1.isBirthdayToday, true);
    assert.equal(res1.daysUntilNextBirthday, 0);
    passedAssertions += 6;

    // Leap year birthday (Feb 29, 2004) in a non-leap year (2025)
    const feb28NonLeap = calculateAge('2004-02-29', '2025-02-28');
    assert.equal(feb28NonLeap.valid, true);
    assert.equal(feb28NonLeap.years, 21);
    assert.equal(feb28NonLeap.months, 0);
    assert.equal(feb28NonLeap.days, 0);
    assert.equal(feb28NonLeap.feb29NoteApplied, true);
    passedAssertions += 5;

    const mar1NonLeap = calculateAge('2004-02-29', '2025-03-01');
    assert.equal(mar1NonLeap.valid, true);
    assert.equal(mar1NonLeap.years, 21);
    assert.equal(mar1NonLeap.months, 0);
    assert.equal(mar1NonLeap.days, 1);
    passedAssertions += 4;

    // Leap year birthday in a leap year (2024-02-28 vs 2024-02-29)
    const feb28Leap = calculateAge('2004-02-29', '2024-02-28');
    assert.equal(feb28Leap.years, 19);
    assert.equal(feb28Leap.months, 11);
    assert.equal(feb28Leap.days, 30);
    passedAssertions += 3;

    const feb29Leap = calculateAge('2004-02-29', '2024-02-29');
    assert.equal(feb29Leap.years, 20);
    assert.equal(feb29Leap.months, 0);
    assert.equal(feb29Leap.days, 0);
    passedAssertions += 3;

    // Month-end date clamping (Jan 31 to Feb 28 in non-leap year)
    const monthEnd = calculateAge('2025-01-31', '2025-02-28');
    assert.equal(monthEnd.valid, true);
    assert.equal(monthEnd.years, 0);
    assert.equal(monthEnd.months, 1);
    assert.equal(monthEnd.days, 0);
    assert.equal(monthEnd.totalDays, 28);
    passedAssertions += 5;

    // Future birth date rejected
    const futureDob = calculateAge('2027-01-01', '2026-11-01');
    assert.equal(futureDob.valid, false);
    passedAssertions += 1;

    // Invalid calendar date (Feb 30) rejected
    const invalidFeb = calculateAge('2025-02-30', '2026-11-01');
    assert.equal(invalidFeb.valid, false);
    passedAssertions += 1;

    console.log('✓ [Suite 1] Age Calculator tests passed (32 assertions)');
  }

  // 2. Word Counter Tests (Unicode, characters, sentences, paragraphs, keyword density)
  {
    const sample =
      'PlayBeat Tools compresses photos in your browser. Browser tools keep your photos private!\n\nیہ اردو ٹیکسٹ ہے۔';
    const res = analyzeText(sample);
    assert.equal(res.words, 17);
    assert.equal(res.paragraphs, 2);
    assert.equal(res.sentences, 3);
    assert.ok(res.charactersWithSpaces > res.charactersWithoutSpaces);
    assert.ok(res.topKeywords.some((k) => k.word === 'photos' && k.count === 2));
    assert.ok(res.topKeywords.some((k) => k.word === 'browser' && k.count === 2));
    passedAssertions += 6;
    console.log('✓ [Suite 2] Word Counter tests passed (6 assertions)');
  }

  // 3. QR Payload & Contrast & Generation Tests
  {
    assert.equal(escapeWifiField('My;Net:Name"\\'), 'My\\;Net\\:Name\\"\\\\');
    const wifiPayload = buildQrPayload({
      mode: 'wifi',
      url: '',
      text: '',
      wifiSsid: 'PlayBeat;Cafe',
      wifiPassword: 'pass:123',
      wifiEncryption: 'WPA',
      wifiHidden: false,
      phone: '',
      emailAddress: '',
      emailSubject: '',
      emailBody: '',
    });
    assert.equal(wifiPayload.valid, true);
    assert.equal(wifiPayload.payload, 'WIFI:T:WPA;S:PlayBeat\\;Cafe;P:pass\\:123;;');

    const goodContrast = checkQrContrast('#0F172A', '#FFFFFF');
    assert.equal(goodContrast.isLowContrast, false);
    assert.equal(goodContrast.isInverted, false);

    const lowContrast = checkQrContrast('#CBD5E1', '#FFFFFF');
    assert.equal(lowContrast.isLowContrast, true);

    const inverted = checkQrContrast('#FFFFFF', '#0F172A');
    assert.equal(inverted.isInverted, true);
    assert.equal(inverted.isLowContrast, true);

    const svgOut = await QRCode.toString('https://playbeatdigital.store', {
      type: 'svg',
      margin: 4,
    });
    assert.ok(svgOut.includes('<svg'));
    passedAssertions += 9;
    console.log('✓ [Suite 3] QR Code Generator tests passed (9 assertions)');
  }

  // 4. Urdu Keyboard Cursor & Selection Preservation Tests
  {
    assert.equal(PHONETIC_MAP['a'], 'ا');
    assert.equal(PHONETIC_MAP['A'], 'آ');
    assert.equal(PHONETIC_MAP['p'], 'پ');

    const ins1 = insertAtSelection('پاکان', 3, 3, 'ست');
    assert.equal(ins1.text, 'پاکستان');
    assert.equal(ins1.selectionStart, 5);
    assert.equal(ins1.selectionEnd, 5);

    const ins2 = insertAtSelection('ہیلو دنیا', 5, 9, 'پاکستان');
    assert.equal(ins2.text, 'ہیلو پاکستان');
    assert.equal(ins2.selectionStart, 12);

    const bs1 = backspaceAtSelection('اردو', 4, 4);
    assert.equal(bs1.text, 'ارد');
    assert.equal(bs1.selectionStart, 3);

    const bs2 = backspaceAtSelection('اردو کی بورڈ', 0, 5);
    assert.equal(bs2.text, 'کی بورڈ');
    assert.equal(bs2.selectionStart, 0);
    passedAssertions += 12;
    console.log('✓ [Suite 4] Urdu Keyboard tests passed (12 assertions)');
  }

  // 5. Passport Photo 300 DPI Physical Sizing & Printable Sheet + PDF Generation Tests
  {
    assert.equal(mmToPixels300Dpi(35), 413);
    assert.equal(mmToPixels300Dpi(45), 531);
    assert.equal(inchesToPixels300Dpi(2), 600);

    const p25x35 = getPassportOutputPixels(25, 35, 'mm');
    assert.equal(p25x35.widthPx, 295);
    assert.equal(p25x35.heightPx, 413);

    const sheet4x6 = calculateSheetLayout(
      inchesToPdfPoints(6),
      inchesToPdfPoints(4),
      mmToPdfPoints(35),
      mmToPdfPoints(45)
    );
    assert.equal(sheet4x6.totalCount, 8);

    const sheetA4 = calculateSheetLayout(
      mmToPdfPoints(210),
      mmToPdfPoints(297),
      mmToPdfPoints(35),
      mmToPdfPoints(45)
    );
    assert.equal(sheetA4.totalCount, 30);

    const doc1 = await PDFDocument.create();
    doc1.addPage([595.28, 841.89]);
    const bytes1 = await doc1.save();

    const doc2 = await PDFDocument.create();
    doc2.addPage([595.28, 841.89]);
    doc2.addPage([595.28, 841.89]);
    const bytes2 = await doc2.save();

    const merged = await PDFDocument.create();
    const loaded1 = await PDFDocument.load(bytes1);
    const loaded2 = await PDFDocument.load(bytes2);
    const copied1 = await merged.copyPages(loaded1, [0]);
    const copied2 = await merged.copyPages(loaded2, [0, 1]);
    copied1.forEach((p) => merged.addPage(p));
    copied2.forEach((p) => merged.addPage(p));
    const mergedBytes = await merged.save();

    const reopened = await PDFDocument.load(mergedBytes);
    assert.equal(reopened.getPageCount(), 3);
    passedAssertions += 8;
    console.log('✓ [Suite 5] Passport 300 DPI sizing, sheet layout math, and PDF creation/merge/reopen passed (8 assertions)');
  }

  // 6. Tool Registry, Vercel Configuration & Documentation Integrity Tests
  {
    assert.equal(TOOLS_REGISTRY.length, 20);
    const titles = new Set(TOOLS_REGISTRY.map((t) => t.title));
    const descriptions = new Set(TOOLS_REGISTRY.map((t) => t.metaDescription));
    assert.equal(titles.size, 20, 'All 20 tool titles must be unique');
    assert.equal(descriptions.size, 20, 'All 20 tool meta descriptions must be unique');
    passedAssertions += 3;

    for (const tool of TOOLS_REGISTRY) {
      assert.ok(tool.faqs.length >= 1, `${tool.slug} must have FAQs`);
      assert.ok(tool.guide.paragraphs.length >= 1, `${tool.slug} must have guide paragraphs`);
      assert.ok(tool.relatedTools.length >= 3, `${tool.slug} must have related tools`);
      passedAssertions += 3;
    }

    // Verify vercel.json exists and contains required security headers & trailingSlash
    const vercelJsonPath = path.resolve(process.cwd(), 'vercel.json');
    assert.equal(fs.existsSync(vercelJsonPath), true, 'vercel.json must exist');
    const vercelConfig = JSON.parse(fs.readFileSync(vercelJsonPath, 'utf-8'));
    assert.equal(vercelConfig.trailingSlash, true);
    assert.equal(vercelConfig.outputDirectory, 'out');
    assert.ok(Array.isArray(vercelConfig.headers) && vercelConfig.headers.length >= 3);
    passedAssertions += 4;

    // Verify Cloudflare _headers is removed
    assert.equal(fs.existsSync(path.resolve(process.cwd(), 'public/_headers')), false);
    passedAssertions += 1;

    // Verify docs/LAUNCH_REPORT_AND_CONTENT_PLAN.md exists and has all 30 days
    const docPath = path.resolve(process.cwd(), 'docs/LAUNCH_REPORT_AND_CONTENT_PLAN.md');
    assert.equal(fs.existsSync(docPath), true);
    const docContent = fs.readFileSync(docPath, 'utf-8');
    assert.ok(docContent.includes('Day 1'));
    assert.ok(docContent.includes('Day 30'));
    assert.ok(docContent.includes('admin@playbeatdigital.store'));
    passedAssertions += 5;

    console.log('✓ [Suite 6] Tool Registry (20 tools), vercel.json security headers, and docs integrity passed');
  }

  // 7. Admin Dashboard: Settings Store, Overrides, Contrast Math & SEO Audit Engine Tests
  {
    const {
      AUTOMATIC_DEFAULTS,
      computeEffective,
      getContrastRatio,
      validateSetting,
    } = await import('../src/lib/settingsStore');

    // Default vs Overrides resolution
    assert.equal(AUTOMATIC_DEFAULTS.siteName, 'PlayBeat Tools');
    assert.equal(AUTOMATIC_DEFAULTS.contactEmail, 'admin@playbeatdigital.store');
    passedAssertions += 2;

    // Empty override falls back to automatic default
    const emptyOverrides = { siteName: '', contactEmail: '' };
    const eff1 = computeEffective(emptyOverrides);
    assert.equal(eff1.siteName, 'PlayBeat Tools');
    assert.equal(eff1.contactEmail, 'admin@playbeatdigital.store');
    passedAssertions += 2;

    // Explicit manual override takes effect
    const manualOverrides = { siteName: 'PlayBeat Pro Utilities', contactEmail: 'support@playbeatdigital.store' };
    const eff2 = computeEffective(manualOverrides);
    assert.equal(eff2.siteName, 'PlayBeat Pro Utilities');
    assert.equal(eff2.contactEmail, 'support@playbeatdigital.store');
    passedAssertions += 2;

    // Explicit boolean override: "false" is preserved, not confused with unset
    const boolOverrides = { advertisingEnabled: false };
    const eff3 = computeEffective(boolOverrides);
    assert.equal(eff3.advertisingEnabled, false);
    passedAssertions += 1;

    // Contrast ratio math: #4F46E5 on white
    const indigoContrast = getContrastRatio('#4F46E5', '#ffffff');
    assert.ok(indigoContrast >= 4.5, `Contrast ratio ${indigoContrast} must satisfy WCAG AA ≥ 4.5:1`);
    passedAssertions += 1;

    // Email validation
    assert.equal(validateSetting('contactEmail', 'admin@playbeatdigital.store'), null);
    assert.ok(validateSetting('contactEmail', 'invalid-email') !== null);
    passedAssertions += 2;

    // Technical SEO Audit Engine Tests
    const { runSeoAudit } = await import('../src/lib/seoAuditEngine');
    const sampleHtml = `<!doctype html>
<html lang="en">
  <head>
    <title>PlayBeat Tools – Free Online PDF, Photo & Form Utilities</title>
    <meta name="description" content="Free browser-based tools to compress photos to 50KB, resize passport pictures, merge and reduce PDFs, calculate age, count words, make QR codes and type Urdu." />
    <link rel="canonical" href="https://playbeatdigital.store/" />
    <meta property="og:title" content="PlayBeat Tools" />
    <meta property="og:image" content="https://playbeatdigital.store/og-card.svg" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"PlayBeat Tools"}</script>
  </head>
  <body>
    <h1>PlayBeat Tools</h1>
    <a href="/compress-image/">Compress Image</a>
    <a href="/merge-pdf/">Merge PDF</a>
    <a href="/compress-pdf/">Compress PDF</a>
    <a href="/jpg-to-pdf/">JPG to PDF</a>
    <a href="/passport-photo-maker/">Passport Photo</a>
    <img src="/logo.png" alt="PlayBeat Tools" />
  </body>
</html>`;

    const audit = runSeoAudit(sampleHtml, 'https://playbeatdigital.store/', 'Production (Live)');
    assert.ok(audit.overallScore >= 90, `Audit score ${audit.overallScore} should be ≥ 90 for valid HTML`);
    assert.equal(audit.auditCoveragePercent, 100);
    assert.ok(audit.formulaDescription.includes('PlayBeat Tools technical SEO audit score — not a Google ranking score.'));
    assert.equal(audit.findings.length, 13);
    for (const f of audit.findings) {
      assert.ok(['pass', 'warning', 'error', 'not_checked'].includes(f.status));
      assert.ok(f.reason.length > 0);
      assert.ok(f.recommendedFix.length > 0);
      assert.ok(f.editorLink.startsWith('/admin/'));
    }
    passedAssertions += 18;

    // Verify database migration file exists
    const migrationFile = path.resolve(process.cwd(), 'supabase/migrations/20261102000000_create_admin_and_settings.sql');
    assert.equal(fs.existsSync(migrationFile), true, 'Supabase migration SQL must exist');
    const sqlContent = fs.readFileSync(migrationFile, 'utf-8');
    assert.ok(sqlContent.includes('CREATE TABLE IF NOT EXISTS public.admin_users'));
    assert.ok(sqlContent.includes('CREATE POLICY'));
    assert.ok(sqlContent.includes('is_admin()'));
    passedAssertions += 4;

    console.log('✓ [Suite 7] Admin settings overrides, WCAG contrast math, SEO audit engine (13 checks), and database RLS migrations passed (32 assertions)');
  }

  // 8. XML Sitemap & Search Console Index Suite
  {
    const outDir = path.resolve(process.cwd(), 'out');
    const publicDir = path.resolve(process.cwd(), 'public');

    // Test sitemap_index.xml
    const indexFile = fs.existsSync(path.join(outDir, 'sitemap_index.xml'))
      ? path.join(outDir, 'sitemap_index.xml')
      : path.join(publicDir, 'sitemap_index.xml');
    assert.equal(fs.existsSync(indexFile), true, 'sitemap_index.xml must exist in build output');
    const indexXml = fs.readFileSync(indexFile, 'utf-8');
    assert.ok(indexXml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), 'sitemap_index.xml must have XML declaration');
    assert.ok(indexXml.includes('<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'), 'sitemap_index.xml must declare sitemaps.org namespace');
    assert.ok(indexXml.includes('<loc>https://playbeatdigital.store/sitemap.xml</loc>'), 'sitemap_index.xml must reference https://playbeatdigital.store/sitemap.xml');
    assert.match(indexXml, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/, 'sitemap_index.xml must specify valid ISO lastmod');
    passedAssertions += 5;

    // Test sitemap.xml
    const sitemapFile = fs.existsSync(path.join(outDir, 'sitemap.xml'))
      ? path.join(outDir, 'sitemap.xml')
      : path.join(publicDir, 'sitemap.xml');
    assert.equal(fs.existsSync(sitemapFile), true, 'sitemap.xml must exist in build output');
    const sitemapXml = fs.readFileSync(sitemapFile, 'utf-8');
    assert.ok(sitemapXml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), 'sitemap.xml must have XML declaration');
    assert.ok(sitemapXml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'), 'sitemap.xml must declare urlset namespace');

    // Count URLs in sitemap
    const locMatches = sitemapXml.match(/<loc>(.*?)<\/loc>/g) || [];
    assert.equal(locMatches.length, 52, 'sitemap.xml must contain exactly 52 canonical public URLs');
    passedAssertions += 4;

    // Verify all URLs are production canonical, end with /, and exclude private routes
    for (const match of locMatches) {
      const url = match.replace(/<\/?loc>/g, '');
      assert.ok(url.startsWith('https://playbeatdigital.store/'), `URL ${url} must use production origin`);
      assert.ok(url.endsWith('/'), `URL ${url} must follow trailingSlash convention`);
      assert.equal(url.includes('/admin/'), false, `URL ${url} must never expose /admin/`);
      assert.equal(url.includes('/404/'), false, `URL ${url} must never expose /404/`);
      assert.equal(url.includes('localhost'), false, `URL ${url} must never contain localhost`);
    }
    passedAssertions += 5 * 52;

    // Verify lastmod tags match YYYY-MM-DD
    const lastmodMatches = sitemapXml.match(/<lastmod>(.*?)<\/lastmod>/g) || [];
    assert.equal(lastmodMatches.length, 52, 'Each URL in sitemap.xml must possess a lastmod tag');
    for (const modMatch of lastmodMatches) {
      const dateStr = modMatch.replace(/<\/?lastmod>/g, '');
      assert.match(dateStr, /^\d{4}-\d{2}-\d{2}$/, `lastmod ${dateStr} must be ISO YYYY-MM-DD`);
    }
    passedAssertions += 53;

    // Test robots.txt
    const robotsFile = fs.existsSync(path.join(outDir, 'robots.txt'))
      ? path.join(outDir, 'robots.txt')
      : path.join(publicDir, 'robots.txt');
    assert.equal(fs.existsSync(robotsFile), true, 'robots.txt must exist in build output');
    const robotsTxt = fs.readFileSync(robotsFile, 'utf-8');
    assert.ok(robotsTxt.includes('Sitemap: https://playbeatdigital.store/sitemap_index.xml'), 'robots.txt must reference sitemap_index.xml');
    assert.ok(robotsTxt.includes('Sitemap: https://playbeatdigital.store/sitemap.xml'), 'robots.txt must reference sitemap.xml');
    assert.ok(robotsTxt.includes('Disallow: /admin/'), 'robots.txt must disallow /admin/');
    passedAssertions += 4;

    console.log('✓ [Suite 8] XML sitemaps (52 routes), Search Console index, and robots.txt directives passed');
  }

  // 9. Multi-Country AI & OTT Marketplace Integrity Suite
  {
    const { SUPPORTED_COUNTRIES, formatCurrencyAmount } = await import('../src/data/countries');
    const { AI_TOOLS_SEED, OTT_PROVIDERS_SEED, DIGITAL_PRODUCTS_SEED, PAYMENT_GATEWAYS_SEED } = await import('../src/data/marketplaceSeed');
    const { sanitizeMarketplaceUrl } = await import('../src/lib/marketplaceService');

    assert.equal(SUPPORTED_COUNTRIES.length, 5);
    const codes = SUPPORTED_COUNTRIES.map((c) => c.code);
    assert.deepEqual(codes, ['BD', 'PK', 'AE', 'QA', 'SA']);
    assert.equal(formatCurrencyAmount(null, SUPPORTED_COUNTRIES[0]), 'Check official pricing');
    assert.equal(formatCurrencyAmount(1200, SUPPORTED_COUNTRIES[0]), '৳1,200');
    assert.equal(formatCurrencyAmount(50, SUPPORTED_COUNTRIES[2]), 'AED 50');
    passedAssertions += 5;

    // AI & OTT & Digital catalog integrity
    assert.ok(AI_TOOLS_SEED.length >= 16, 'Must include all requested AI tools');
    assert.ok(OTT_PROVIDERS_SEED.length >= 7, 'Must include all regional OTT providers');
    assert.equal(DIGITAL_PRODUCTS_SEED.length, 8, 'Must include all 8 digital product categories');

    // Verify NO reseller or payment gateway is enabled by default without agreement/secrets
    for (const item of [...AI_TOOLS_SEED, ...OTT_PROVIDERS_SEED, ...DIGITAL_PRODUCTS_SEED]) {
      assert.equal(item.resellerEnabled, false, `${item.slug} must not enable unauthorized reselling`);
      assert.ok(item.officialUrl.startsWith('https://') || item.officialUrl.startsWith('/'));
    }
    for (const gw of PAYMENT_GATEWAYS_SEED) {
      assert.equal(gw.isEnabled, false, `Payment gateway ${gw.id} must remain disabled until verified`);
      assert.equal(gw.complianceStatus, 'configuration_required');
    }

    // Verify URL sanitizer blocks unsafe schemes
    assert.equal(sanitizeMarketplaceUrl('javascript:alert(1)'), '');
    assert.equal(sanitizeMarketplaceUrl('data:text/html,<script>'), '');
    assert.equal(sanitizeMarketplaceUrl('//evil.example/phish'), '');
    assert.equal(sanitizeMarketplaceUrl('https://www.netflix.com/'), 'https://www.netflix.com/');
    assert.equal(sanitizeMarketplaceUrl('/contact/'), '/contact/');

    // Verify country-specific OTT mapping (Chorki/Bongo/Hoichoi BD, Tamasha PK, OSN+ GCC)
    const chorki = OTT_PROVIDERS_SEED.find((i) => i.slug === 'chorki')!;
    const tamasha = OTT_PROVIDERS_SEED.find((i) => i.slug === 'tamasha')!;
    const osn = OTT_PROVIDERS_SEED.find((i) => i.slug === 'osn-plus')!;
    const starz = OTT_PROVIDERS_SEED.find((i) => i.slug === 'starzplay')!;
    assert.equal(chorki.countryOffers.BD.isAvailable, true);
    assert.equal(chorki.countryOffers.SA.isAvailable, false);
    assert.equal(tamasha.countryOffers.PK.isAvailable, true);
    assert.equal(tamasha.countryOffers.BD.isAvailable, false);
    assert.equal(osn.countryOffers.AE.isAvailable, true);
    assert.equal(osn.countryOffers.QA.isAvailable, true);
    assert.equal(osn.countryOffers.SA.isAvailable, true);
    assert.equal(osn.countryOffers.BD.isAvailable, false);
    assert.equal(starz.countryOffers.PK.isAvailable, true);
    assert.equal(starz.countryOffers.AE.isAvailable, true);

    // Verify marketplace SQL migration exists with RLS
    const mpMigration = path.resolve(process.cwd(), 'supabase/migrations/20261218000000_create_marketplace_catalog.sql');
    assert.equal(fs.existsSync(mpMigration), true, 'Marketplace migration SQL must exist');
    const mpSql = fs.readFileSync(mpMigration, 'utf-8');
    assert.ok(mpSql.includes('CREATE TABLE IF NOT EXISTS public.marketplace_items'));
    assert.ok(mpSql.includes('CREATE TABLE IF NOT EXISTS public.digital_product_assets'));
    assert.ok(mpSql.includes('digital_assets_admin_only'));
    passedAssertions += 28;

    console.log('✓ [Suite 9] Multi-country marketplace (5 markets, AI/OTT/Digital catalogs, URL sanitizer, disabled payment gateways, RLS migration) passed');
  }

  // 10. Global Gaming + 196-Country Currency Engine + 20 Tools + Problem Search Suite
  {
    const { GLOBAL_COUNTRIES, NEUTRAL_DEFAULT_COUNTRY_CODE, isValidIsoCountry } = await import('../src/data/globalCountries');
    const { convertUsdToCurrency, convertBetweenCurrencies, FALLBACK_FX_RATES_USD } = await import('../src/lib/currencyEngine');
    const { GAMING_CATALOG, GAMING_CATEGORIES, GAMING_TRENDING_LIST } = await import('../src/data/gamingCatalog');
    const { searchProblemIndex } = await import('../src/lib/problemSearch');

    assert.ok(GLOBAL_COUNTRIES.length >= 190, `Expected >= 190 ISO countries, got ${GLOBAL_COUNTRIES.length}`);
    assert.equal(NEUTRAL_DEFAULT_COUNTRY_CODE, 'US', 'Neutral default country must be US (never BD/PK)');
    assert.equal(isValidIsoCountry('DE'), true);
    assert.equal(isValidIsoCountry('JP'), true);
    assert.equal(isValidIsoCountry('ZZ'), false);
    passedAssertions += 5;

    const eur = convertUsdToCurrency(100, 'EUR', FALLBACK_FX_RATES_USD);
    assert.ok(eur !== null && eur > 50 && eur < 150, 'USD -> EUR conversion must be sensible');
    const jpy = convertBetweenCurrencies(10, 'USD', 'JPY', FALLBACK_FX_RATES_USD);
    assert.ok(jpy !== null && jpy > 1000, 'USD -> JPY conversion must be sensible');
    passedAssertions += 2;

    assert.equal(GAMING_CATEGORIES.length, 11, 'Must define all 11 gaming category routes');
    assert.ok(GAMING_CATALOG.length >= 20, 'Gaming catalog must cover games, top-ups, gift cards, subs, DLC & accessories');
    for (const item of GAMING_CATALOG) {
      assert.equal(item.artworkImage.includes('k4g.com'), false, `${item.id} must not use K4G CDN artwork`);
      assert.equal(item.officialStoreUrl.includes('k4g.com'), false, `${item.id} must not link to K4G`);
      assert.ok(item.artworkImage.startsWith('/assets/gaming/'), `${item.id} must use original local artwork`);
    }
    for (const entry of GAMING_TRENDING_LIST) {
      assert.equal(entry.metricType, 'editorial_curated', 'Seeded trending entries must be honestly labeled editorial_curated');
    }
    passedAssertions += 2 + GAMING_CATALOG.length * 3 + GAMING_TRENDING_LIST.length;

    const pdfMatches = searchProblemIndex('reduce my pdf to 200kb');
    assert.equal(pdfMatches[0]?.href, '/compress-pdf/', 'Intent search must rank /compress-pdf/ first');
    const passMatches = searchProblemIndex('strong password');
    assert.equal(passMatches[0]?.href, '/password-generator/', 'Intent search must rank /password-generator/ first');
    const jsonMatches = searchProblemIndex('json formatter');
    assert.equal(jsonMatches[0]?.href, '/json-formatter/', 'Intent search must rank /json-formatter/ first');
    passedAssertions += 3;

    const globalSqlPath = path.resolve(process.cwd(), 'supabase/migrations/20261218120000_global_marketplace_expansion.sql');
    assert.equal(fs.existsSync(globalSqlPath), true, 'Global marketplace SQL migration must exist');
    const globalSql = fs.readFileSync(globalSqlPath, 'utf-8');
    assert.ok(globalSql.includes('CREATE TABLE IF NOT EXISTS public.global_markets'));
    assert.ok(globalSql.includes('CREATE TABLE IF NOT EXISTS public.gaming_products'));
    assert.ok(globalSql.includes('ALTER TABLE public.global_orders ENABLE ROW LEVEL SECURITY'));
    passedAssertions += 4;

    console.log(`✓ [Suite 10] Global marketplace (${GLOBAL_COUNTRIES.length} countries, FX engine, 11 gaming routes, zero K4G assets, problem search, global RLS migration) passed`);
  }

  console.log(`\nAll 10 suites (${passedAssertions} total assertions) in PlayBeat Digital verification passed!`);
}

runAllTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
