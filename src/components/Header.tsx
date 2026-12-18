import React, { useState } from 'react';
import { Globe, Menu, Search, X } from 'lucide-react';
import { useCountry } from '../context/CountryContext';
import { SUPPORTED_COUNTRIES } from '../data/countries';
import { ALL_MARKETPLACE_SEED } from '../data/marketplaceSeed';
import { TOOLS_REGISTRY } from '../data/toolsRegistry';
import { CountrySelector } from './CountrySelector';
import { ThemeToggle } from './ThemeToggle';
import { ToolIcon } from './ToolIcon';

interface HeaderProps {
  currentPath: string;
  onNavigate: (href: string, e?: React.MouseEvent<HTMLAnchorElement>) => void;
}

const MAIN_NAV_LINKS = [
  { label: 'Gaming', href: '/gaming/', match: (p: string) => p.startsWith('/gaming') },
  { label: 'Tools', href: '/#tools-directory', match: () => false },
  { label: 'AI Tools', href: '/ai-tools/', match: (p: string) => p.startsWith('/ai-tools') },
  {
    label: 'Subscriptions',
    href: '/ott-subscriptions/',
    match: (p: string) => p.startsWith('/ott-subscriptions'),
  },
  {
    label: 'Digital Products',
    href: '/digital-products/',
    match: (p: string) => p.startsWith('/digital-products'),
  },
  { label: 'Guides', href: '/blog/', match: (p: string) => p.startsWith('/blog') },
  { label: 'About', href: '/about/', match: (p: string) => p.startsWith('/about') },
  { label: 'Contact', href: '/contact/', match: (p: string) => p.startsWith('/contact') },
];

export const Header: React.FC<HeaderProps> = ({ currentPath, onNavigate }) => {
  const { globalCountry, suggestedGlobalCountry, acceptSuggestion, dismissSuggestion } = useCountry();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  const q = quickQuery.trim().toLowerCase();

  const filteredTools = q
    ? TOOLS_REGISTRY.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.searchAliases.some((a) => a.toLowerCase().includes(q))
      )
    : TOOLS_REGISTRY;

  const filteredMarketplace = q
    ? ALL_MARKETPLACE_SEED.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.primaryCategory.toLowerCase().includes(q) ||
          m.shortDescription.toLowerCase().includes(q) ||
          m.filterTags.some((tag) => tag.toLowerCase().includes(q))
      ).slice(0, 8)
    : [];

  const handleLinkClick = (href: string, e: React.MouseEvent<HTMLAnchorElement>) => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    onNavigate(href, e);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-5 h-14 flex items-center justify-between gap-1.5 lg:gap-4">
        {/* Zone 1: Brand Logo */}
        <a
          href="/"
          onClick={(e) => handleLinkClick('/', e)}
          className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 rounded-md py-1 group"
          aria-label="PlayBeat Digital Home"
        >
          <img
            src="/logo.png"
            alt="PlayBeat Digital"
            className="h-6 sm:h-8 w-auto object-contain dark:hidden transition-transform duration-200 group-hover:scale-[1.02]"
            width="144"
            height="32"
          />
          <img
            src="/logo-dark.png"
            alt="PlayBeat Digital"
            className="h-6 sm:h-8 w-auto object-contain hidden dark:block transition-transform duration-200 group-hover:scale-[1.02]"
            width="144"
            height="32"
          />
        </a>

        {/* Zone 2: All 8 Main Navigation Sections */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[13px] font-medium text-slate-600 dark:text-slate-300 min-w-0"
        >
          {MAIN_NAV_LINKS.map((item) => {
            const active = item.match(currentPath);
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLinkClick(item.href, e)}
                className={`hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : ''
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Country Selector, Search, Theme Toggle & Mobile Menu Button */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <CountrySelector compact />

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-expanded={searchOpen}
            aria-label="Search tools and marketplace"
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search
              className="w-4 h-4 text-slate-500 dark:text-slate-400"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Search</span>
          </button>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <>
                <X className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Close</span>
              </>
            ) : (
              <>
                <Menu className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Menu</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Optional Non-Intrusive Global IP/Browser Country Suggestion Strip */}
      {suggestedGlobalCountry && (
        <div className="border-t border-indigo-200/70 dark:border-indigo-900/60 bg-indigo-50/90 dark:bg-indigo-950/60">
          <div className="max-w-7xl mx-auto px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-200">
            <div className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
              <span>
                Browsing from <strong>{suggestedGlobalCountry.flag} {suggestedGlobalCountry.name}</strong>? Switch currency estimates to {suggestedGlobalCountry.currencyCode} (current: {globalCountry.code}).
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={acceptSuggestion}
                className="px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white font-semibold cursor-pointer"
              >
                Switch to {suggestedGlobalCountry.code}
              </button>
              <button
                type="button"
                onClick={dismissSuggestion}
                className="px-2 py-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
              >
                Keep {globalCountry.code}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified Quick Search Dropdown Panel */}
      {searchOpen && (
        <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg">
          <div className="max-w-3xl mx-auto px-4 py-3">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search free tools, AI apps (ChatGPT, Gemini, Runway), OTT (Netflix, Chorki, OSN+), or templates..."
                aria-label="Search PlayBeat Digital"
                autoFocus
                className="w-full pl-10 pr-20 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
              {quickQuery && (
                <button
                  type="button"
                  onClick={() => setQuickQuery('')}
                  className="absolute right-3 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="mt-2.5 max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {filteredMarketplace.length > 0 && (
                <div className="pb-2">
                  <div className="px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Marketplace Directory
                  </div>
                  {filteredMarketplace.map((m) => {
                    const dest =
                      m.itemType === 'ai_tool'
                        ? '/ai-tools/'
                        : m.itemType === 'ott_provider'
                          ? '/ott-subscriptions/'
                          : '/digital-products/';
                    return (
                      <a
                        key={m.id}
                        href={dest}
                        onClick={(e) => handleLinkClick(dest, e)}
                        className="flex items-center justify-between py-2 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {m.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {m.shortDescription}
                          </div>
                        </div>
                        <span className="text-xs text-indigo-600 dark:text-indigo-400 shrink-0 ml-2 font-medium">
                          {m.primaryCategory}
                        </span>
                      </a>
                    );
                  })}
                </div>
              )}

              {filteredTools.length === 0 && filteredMarketplace.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  No tools or marketplace items matched &ldquo;{quickQuery}&rdquo;.{' '}
                  <button
                    type="button"
                    onClick={() => setQuickQuery('')}
                    className="text-indigo-600 dark:text-indigo-400 font-medium underline ml-1 cursor-pointer"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <div className={filteredMarketplace.length > 0 ? 'pt-2' : ''}>
                  {filteredMarketplace.length > 0 && (
                    <div className="px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Free Browser Tools
                    </div>
                  )}
                  {filteredTools.map((tool) => (
                    <a
                      key={tool.slug}
                      href={`/${tool.slug}/`}
                      onClick={(e) => handleLinkClick(`/${tool.slug}/`, e)}
                      className="flex items-center justify-between py-2 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="p-1.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 shrink-0">
                          <ToolIcon name={tool.iconName} className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {tool.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {tool.shortDescription}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-slate-400 dark:text-slate-500 shrink-0 ml-2">
                        {tool.category}
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Accessible Mobile & Tablet Navigation Menu */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-4 max-h-[80vh] overflow-y-auto"
        >
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Marketplace &amp; Sections
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {MAIN_NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLinkClick(item.href, e)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    item.match(currentPath)
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Country Editions
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SUPPORTED_COUNTRIES.map((c) => (
                <a
                  key={c.code}
                  href={`/${c.slug}/`}
                  onClick={(e) => handleLinkClick(`/${c.slug}/`, e)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <span aria-hidden="true">{c.flag}</span>
                  <span>{c.name}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              All {TOOLS_REGISTRY.length} Free Browser Tools
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {TOOLS_REGISTRY.map((tool) => (
                <a
                  key={tool.slug}
                  href={`/${tool.slug}/`}
                  onClick={(e) => handleLinkClick(`/${tool.slug}/`, e)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <ToolIcon
                    name={tool.iconName}
                    className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0"
                  />
                  <span>{tool.name}</span>
                </a>
              ))}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};
