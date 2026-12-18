import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock, Search, X } from 'lucide-react';
import {
  POPULAR_SEARCH_PROMPTS,
  ProblemSearchResult,
  searchProblemIndex,
} from '../lib/problemSearch';
import { ToolIcon } from './ToolIcon';

const RECENT_STORAGE_KEY = 'playbeat_recent_tools_v1';

interface GlobalSearchBarProps {
  onNavigate: (href: string, e?: React.MouseEvent<HTMLAnchorElement>) => void;
  variant?: 'hero-dark' | 'light';
  placeholder?: string;
}

function readRecent(): { title: string; href: string }[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { title: string; href: string }[];
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

function saveRecent(title: string, href: string) {
  if (typeof window === 'undefined') return;
  try {
    const current = readRecent().filter((r) => r.href !== href);
    window.localStorage.setItem(
      RECENT_STORAGE_KEY,
      JSON.stringify([{ title, href }, ...current].slice(0, 5))
    );
  } catch {
    // ignore storage errors
  }
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  onNavigate,
  variant = 'hero-dark',
  placeholder = "What's your problem? Find an instant tool, game, or AI app...",
}) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [recent, setRecent] = useState<{ title: string; href: string }[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRecent(readRecent());
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const results = useMemo(() => searchProblemIndex(query, 10), [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const choose = (item: Pick<ProblemSearchResult, 'title' | 'href'>) => {
    saveRecent(item.title, item.href);
    setRecent(readRecent());
    setOpen(false);
    setQuery('');
    onNavigate(item.href);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!open || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      choose(results[activeIndex]);
    }
  };

  const isDark = variant === 'hero-dark';

  return (
    <div ref={wrapperRef} className="relative w-full max-w-2xl">
      <div className="relative flex items-center">
        <Search
          className={`w-4 h-4 sm:w-5 sm:h-5 absolute left-4 pointer-events-none ${
            isDark ? 'text-cyan-300' : 'text-slate-400'
          }`}
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Global problem solver search"
          className={`w-full pl-11 sm:pl-12 pr-10 py-3.5 text-sm rounded-2xl border transition-shadow focus:outline-none focus:ring-2 ${
            isDark
              ? 'bg-slate-900/90 border-cyan-500/35 text-white placeholder:text-slate-400 focus:ring-cyan-400 shadow-lg shadow-cyan-950/30'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:ring-indigo-600'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search query"
            className="absolute right-3 p-1 rounded-md text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {open && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className={`absolute left-0 right-0 mt-2 rounded-2xl border shadow-2xl overflow-hidden z-50 max-h-96 overflow-y-auto ${
            isDark
              ? 'bg-[#0F1629] border-slate-700 text-slate-100'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
          }`}
        >
          {query.trim() === '' ? (
            <div className="p-4 space-y-4">
              {recent.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Recently Opened</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recent.map((r) => (
                      <a
                        key={r.href}
                        href={r.href}
                        onClick={(e) => {
                          e.preventDefault();
                          choose(r);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                          isDark
                            ? 'bg-slate-800 hover:bg-slate-700 text-cyan-200'
                            : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {r.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-400">
                  Popular Searches
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_SEARCH_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setQuery(prompt)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-slate-800/80 hover:bg-cyan-500/20 text-slate-200 border border-slate-700'
                          : 'bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              No matches for &ldquo;{query}&rdquo;. Try searching &ldquo;compress pdf&rdquo;, &ldquo;password&rdquo;, &ldquo;minecraft&rdquo;, or &ldquo;invoice&rdquo;.
            </div>
          ) : (
            <div className="p-2 divide-y divide-slate-800/40">
              {results.map((item, idx) => (
                <a
                  key={item.id}
                  href={item.href}
                  role="option"
                  aria-selected={idx === activeIndex}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={(e) => {
                    e.preventDefault();
                    choose(item);
                  }}
                  className={`flex items-center justify-between gap-3 p-2.5 rounded-xl transition-colors ${
                    idx === activeIndex
                      ? isDark
                        ? 'bg-cyan-500/15'
                        : 'bg-indigo-50 dark:bg-indigo-950/60'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {item.iconName && (
                      <span
                        className={`p-2 rounded-lg shrink-0 ${
                          isDark
                            ? 'bg-slate-800 text-cyan-300'
                            : 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                        }`}
                      >
                        <ToolIcon name={item.iconName} className="w-4 h-4" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{item.title}</div>
                      <div className="text-xs text-slate-400 truncate">{item.subtitle}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[11px] font-medium ${
                        isDark ? 'text-cyan-300' : 'text-indigo-600 dark:text-indigo-400'
                      }`}
                    >
                      {item.badgeLabel}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
