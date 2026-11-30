import { FormEvent, KeyboardEvent, useCallback, useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CornerDownLeft,
  Globe,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';
import { searchSite } from '../utils/siteSearch';
import {
  containsInappropriateContent,
  containsLiveInappropriateContent,
} from '../utils/contentModeration';

interface SiteSearchBarProps {
  onNavigate: (page: PageId) => void;
  focusTrigger: number;
}

interface ParsedAiOverview {
  headline: string;
  summary: string;
  keyPoints: string[];
  ctaPage: PageId | null;
  ctaLabel: string | null;
}

const VALID_NAV_PAGES: readonly PageId[] = [
  'home',
  'services',
  'why-choose-me',
  'gallery',
  'rules',
  'faq',
  'reviews',
  'weather',
  'car-type',
  'quiz',
  'book',
  'manage-booking',
  'client-login',
  'owner-login',
  'legal',
  'website-code',
  'website-made-with',
];

const POPULAR_SEARCHES: string[] = [
  '£15 deep clean',
  '£10 vs £15 clean',
  'Are 7 seaters allowed?',
  'Stains & pet hair removal',
  'Which streets do you cover?',
  'Do you wash the outside?',
];

function toSafePage(rawPage: string | undefined): PageId {
  const cleaned = rawPage?.trim().toLowerCase();
  if (cleaned && (VALID_NAV_PAGES as readonly string[]).includes(cleaned)) {
    return cleaned as PageId;
  }
  return 'services';
}

function parseStreamedAiOverview(rawText: string): ParsedAiOverview {
  const normalizedRaw = rawText
    .replace(/\*\*/g, '')
    .replace(/([^\n])\s+(SUMMARY:|CTA:)/gi, '$1\n$2');
  const lines = normalizedRaw.split(/\r?\n/);
  let headline = '';
  const summaryParts: string[] = [];
  const keyPoints: string[] = [];
  let ctaPage: PageId | null = null;
  let ctaLabel: string | null = null;
  let inSummary = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Skip partial prefix markers still streaming before their colon
    if (/^(H(E(A(D(L(I(N(E)?)?)?)?)?)?)?|S(U(M(M(A(R(Y)?)?)?)?)?)?|C(T(A)?)?|[-•*])$/i.test(line)) {
      continue;
    }

    if (/^HEADLINE:\s*/i.test(line)) {
      headline = line.replace(/^HEADLINE:\s*/i, '').trim();
      inSummary = false;
    } else if (/^SUMMARY:\s*/i.test(line)) {
      const rest = line.replace(/^SUMMARY:\s*/i, '').trim();
      if (rest) summaryParts.push(rest);
      inSummary = true;
    } else if (/^CTA:\s*/i.test(line) || /^(home|services|why-choose-me|gallery|rules|faq|reviews|weather|car-type|quiz|book|manage-booking|client-login|owner-login|legal|website-code|website-made-with)\|/i.test(line)) {
      inSummary = false;
      const rest = line.replace(/^CTA:\s*/i, '').trim();
      const [rawPage, rawLabel] = rest.split('|').map((s) => s.trim());
      if (rawPage && rawLabel) {
        ctaPage = toSafePage(rawPage);
        ctaLabel = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1);
      }
    } else if (/^[-•*]\s+/.test(line)) {
      inSummary = false;
      const bullet = line.replace(/^[-•*]\s+/, '').trim();
      if (bullet) keyPoints.push(bullet);
    } else if (inSummary || !headline) {
      summaryParts.push(line);
    }
  }

  return {
    headline,
    summary: summaryParts.join(' '),
    keyPoints,
    ctaPage,
    ctaLabel,
  };
}

export function SiteSearchBar({ onNavigate, focusTrigger }: SiteSearchBarProps) {
  const { siteContent } = useSiteContent();
  const sb = siteContent.searchBar;
  const popularChips = sb.popularChips.length > 0 ? sb.popularChips : POPULAR_SEARCHES;

  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'autocomplete' | 'results'>('autocomplete');
  const [activeIndex, setActiveIndex] = useState(0);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiStreamText, setAiStreamText] = useState('');
  const [lastSearchedQuery, setLastSearchedQuery] = useState('');
  const [blockedModalOpen, setBlockedModalOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const clientCacheRef = useRef<Map<string, string>>(new Map());
  const listboxId = useId();

  // Lightweight local autocomplete query phrases while typing
  const autocompleteQueries = useMemo(() => {
    const trimmed = deferredQuery.trim();
    if (!trimmed) return popularChips;

    const localOutput = searchSite(trimmed, siteContent);
    const dynamicSuggestions = localOutput.results
      .map((item) => item.entry.title.replace(/\s+—.*$/, '').trim())
      .filter((text) => text.length > 0 && text.toLowerCase() !== trimmed.toLowerCase());

    const merged = [trimmed, ...dynamicSuggestions, ...popularChips];
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const phrase of merged) {
      const key = phrase.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(phrase);
      }
      if (unique.length >= 6) break;
    }
    return unique;
  }, [deferredQuery, siteContent, popularChips]);

  // Instant 0ms Google-style organic results computed locally for the searched query
  const instantWebResults = useMemo(() => {
    if (!lastSearchedQuery) return [];
    const output = searchSite(lastSearchedQuery, siteContent);
    return output.results.slice(0, 3);
  }, [lastSearchedQuery, siteContent]);

  const parsedOverview = useMemo(
    () => parseStreamedAiOverview(aiStreamText),
    [aiStreamText],
  );

  const relatedQueries = useMemo(() => {
    const currentLower = lastSearchedQuery.toLowerCase();
    return popularChips.filter((s) => s.toLowerCase() !== currentLower).slice(0, 4);
  }, [lastSearchedQuery, popularChips]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Focus search input when triggered from Navbar button
  useEffect(() => {
    if (focusTrigger > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        inputRef.current?.focus();
        setIsOpen(true);
      }, 60);
    }
  }, [focusTrigger]);

  // Press '/' anywhere outside form inputs to focus search bar
  useEffect(() => {
    const handleGlobalKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      inputRef.current?.focus();
      setIsOpen(true);
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  // Abort in-flight request on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Silently hydrate client memory cache from server pre-warmed popular AI Overviews
  const siteSig = useMemo(
    () => `${siteContent.brandName}|${siteContent.packages.map((p) => p.priceGBP).join(',')}`,
    [siteContent.brandName, siteContent.packages],
  );

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void fetch('/api/search/prewarmed')
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { items?: Record<string, string> } | null) => {
          if (cancelled || !data?.items) return;
          for (const [qKey, text] of Object.entries(data.items)) {
            if (!text) continue;
            const fullKey = `${siteSig}::${qKey}`;
            if (!clientCacheRef.current.has(fullKey)) {
              clientCacheRef.current.set(fullKey, text);
            }
          }
        })
        .catch(() => {
          // Non-fatal prewarm hydration
        });
    }, 800);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [siteSig, isOpen]);

  const triggerInappropriateBlock = useCallback(() => {
    abortRef.current?.abort();
    setQuery('');
    setAiLoading(false);
    setAiError(null);
    setAiStreamText('');
    setLastSearchedQuery('');
    setViewMode('autocomplete');
    setIsOpen(false);
    setBlockedModalOpen(true);
  }, []);

  const closeBlockedModal = useCallback(() => {
    setBlockedModalOpen(false);
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  }, []);

  // Catch boundary-only inappropriate words if the user stops typing without pressing space/Enter
  useEffect(() => {
    if (!query.trim() || blockedModalOpen) return;
    const timer = window.setTimeout(() => {
      if (containsInappropriateContent(query)) {
        triggerInappropriateBlock();
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [query, blockedModalOpen, triggerInappropriateBlock]);

  // Allow Escape to dismiss the inappropriate-content modal
  useEffect(() => {
    if (!blockedModalOpen) return;
    const handleEsc = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeBlockedModal();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [blockedModalOpen, closeBlockedModal]);

  const runGoogleAiSearch = async (rawTerm: string) => {
    const cleanTerm = rawTerm.trim();
    if (!cleanTerm) {
      setViewMode('autocomplete');
      setIsOpen(true);
      inputRef.current?.focus();
      return;
    }

    if (containsInappropriateContent(cleanTerm)) {
      triggerInappropriateBlock();
      return;
    }

    setQuery(cleanTerm);
    setLastSearchedQuery(cleanTerm);
    setViewMode('results');
    setIsOpen(true);
    setAiError(null);

    const cacheKey = `${siteSig}::${cleanTerm.toLowerCase().replace(/\s+/g, ' ')}`;
    let cachedText = clientCacheRef.current.get(cacheKey);
    if (!cachedText) {
      try {
        const raw = localStorage.getItem(`ai_search_v3:${cacheKey}`);
        if (raw) {
          const parsed = JSON.parse(raw) as { text: string; exp: number };
          if (parsed.exp > Date.now() && parsed.text) {
            cachedText = parsed.text;
            clientCacheRef.current.set(cacheKey, parsed.text);
          }
        }
      } catch {
        // Ignore storage errors
      }
    }
    if (cachedText) {
      setAiStreamText(cachedText);
      setAiLoading(false);
      return;
    }

    setAiStreamText('');
    setAiLoading(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/search/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: cleanTerm }),
        signal: controller.signal,
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('text/event-stream')) {
        const errData = (await res.json().catch(() => ({}))) as {
          error?: string;
          blocked?: boolean;
        };
        if (errData.blocked) {
          triggerInappropriateBlock();
          return;
        }
        throw new Error(errData.error || 'Could not complete AI search right now.');
      }

      if (!res.body) {
        throw new Error('Streaming response body unavailable.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';
      let streamCompleted = false;

      while (!streamCompleted) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let splitIndex = buffer.indexOf('\n\n');
        while (splitIndex !== -1) {
          const eventBlock = buffer.slice(0, splitIndex);
          buffer = buffer.slice(splitIndex + 2);

          for (const line of eventBlock.split('\n')) {
            if (!line.startsWith('data:')) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;
            const payload = JSON.parse(jsonStr) as {
              chunk?: string;
              done?: boolean;
              error?: string;
            };
            if (payload.error) {
              throw new Error(payload.error);
            }
            if (payload.chunk) {
              accumulated += payload.chunk;
              setAiStreamText(accumulated);
            }
            if (payload.done) {
              streamCompleted = true;
            }
          }
          splitIndex = buffer.indexOf('\n\n');
        }
      }

      if (accumulated.trim()) {
        clientCacheRef.current.set(cacheKey, accumulated);
        try {
          localStorage.setItem(
            `ai_search_v3:${cacheKey}`,
            JSON.stringify({ text: accumulated, exp: Date.now() + 30 * 60_000 }),
          );
        } catch {
          // Ignore storage quota errors
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setAiStreamText('');
      setAiError(err instanceof Error ? err.message : 'Could not complete AI search right now.');
    } finally {
      if (abortRef.current === controller) {
        setAiLoading(false);
      }
    }
  };

  const navigateFromResult = (page: string) => {
    setIsOpen(false);
    onNavigate(toSafePage(page));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (containsInappropriateContent(query)) {
      triggerInappropriateBlock();
      return;
    }
    if (!query.trim()) {
      setViewMode('autocomplete');
      setIsOpen(true);
      inputRef.current?.focus();
      return;
    }
    const selectedTerm =
      viewMode === 'autocomplete' && activeIndex > 0 && autocompleteQueries[activeIndex]
        ? autocompleteQueries[activeIndex]
        : query.trim();
    void runGoogleAiSearch(selectedTerm);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (viewMode !== 'autocomplete' || autocompleteQueries.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) => (prev + 1) % autocompleteQueries.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) => (prev - 1 + autocompleteQueries.length) % autocompleteQueries.length);
    }
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setQuery('');
    setAiLoading(false);
    setAiError(null);
    setAiStreamText('');
    setLastSearchedQuery('');
    setViewMode('autocomplete');
    setIsOpen(true);
    inputRef.current?.focus();
  };

  return (
    <div
      ref={containerRef}
      className="relative z-30 max-w-5xl mx-auto px-5 sm:px-6 pt-4 pb-1"
    >
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Google-style AI search for Bailey's car interior cleaning service ®"
        className="relative"
      >
        {/* Google-style Pill Search Bar */}
        <div
          className={`flex items-center gap-2.5 bg-white border-2 rounded-full pl-4 pr-2 py-1.5 transition-all shadow-[0_4px_20px_rgba(14,165,233,0.12)] ${
            isOpen
              ? 'border-blue-500 shadow-[0_8px_28px_rgba(37,99,235,0.18)]'
              : 'border-sky-300 hover:border-blue-400'
          }`}
        >
          <span
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-tr from-blue-500 via-emerald-400 to-amber-400 text-white shrink-0 shadow-2xs"
            aria-hidden="true"
          >
            <Sparkles className="w-3.5 h-3.5" />
          </span>

          <input
            ref={inputRef}
            type="search"
            value={query}
            onFocus={() => {
              setIsOpen(true);
              if (!aiStreamText && !aiLoading && !aiError) {
                setViewMode('autocomplete');
              }
            }}
            onChange={(e) => {
              const nextVal = e.target.value;
              if (containsLiveInappropriateContent(nextVal)) {
                triggerInappropriateBlock();
                return;
              }
              setQuery(nextVal);
              setViewMode('autocomplete');
              setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            placeholder={sb.placeholder}
            className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none py-1.5"
          />

          {query ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <span
              className="hidden md:inline-flex items-center text-xs font-mono text-slate-400 px-2 py-0.5 rounded-full border border-slate-200 bg-slate-50 shrink-0 select-none"
              aria-hidden="true"
            >
              /
            </span>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{sb.submitButton}</span>
          </button>
        </div>

        {/* Google-style Autocomplete + Streaming AI Overview Results */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              id={listboxId}
              role="region"
              aria-label="Search suggestions and AI overview"
              initial={{ opacity: 0, y: -8, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.99 }}
              transition={{ duration: 0.14, ease: 'easeOut' }}
              className="mt-2.5 bg-white border-2 border-sky-300 rounded-3xl shadow-[0_18px_42px_rgba(15,23,42,0.16)] overflow-hidden"
            >
              {viewMode === 'autocomplete' ? (
                <div>
                  <div className="px-4 py-2.5 bg-sky-50/70 border-b border-sky-100 flex items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="font-bold flex items-center gap-1.5 text-blue-700">
                      <Sparkles className="w-3.5 h-3.5" />
                      {query.trim()
                        ? `${sb.typingHintPrefix} "${query.trim()}"`
                        : sb.emptyHint}
                    </span>
                    {aiStreamText && (
                      <button
                        type="button"
                        onClick={() => setViewMode('results')}
                        className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
                      >
                        Back to last answer
                      </button>
                    )}
                  </div>

                  {!query.trim() ? (
                    <div className="p-4">
                      <p className="text-xs font-bold text-slate-500 mb-2.5">
                        {sb.popularHeading}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {popularChips.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => void runGoogleAiSearch(suggestion)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-blue-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Search className="w-3 h-3 opacity-75" />
                            <span>{suggestion}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto" role="listbox">
                      {autocompleteQueries.map((phrase, idx) => {
                        const isActive = idx === activeIndex;
                        return (
                          <li key={phrase} role="option" aria-selected={isActive}>
                            <button
                              type="button"
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={() => void runGoogleAiSearch(phrase)}
                              className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                isActive ? 'bg-sky-50' : 'bg-white hover:bg-slate-50'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                                <span className="text-sm font-medium text-slate-800 truncate">
                                  {phrase}
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 shrink-0">
                                <span className="hidden sm:inline">Ask AI</span>
                                <CornerDownLeft className="w-3.5 h-3.5" />
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              ) : (
                <div className="max-h-[75vh] overflow-y-auto">
                  {/* Top Google Results Sub-header */}
                  <div className="px-4 sm:px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="truncate">
                      Results for <strong className="text-slate-800">&ldquo;{lastSearchedQuery}&rdquo;</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="inline-flex items-center gap-1 font-semibold text-slate-500 hover:text-slate-800 cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Close</span>
                    </button>
                  </div>

                  {/* Error Banner */}
                  {aiError && (
                    <div className="p-5 sm:p-6 bg-rose-50 border-b border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-bold text-rose-900">
                            Couldn&apos;t load AI Overview
                          </p>
                          <p className="text-xs sm:text-sm text-rose-700 mt-0.5">{aiError}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const siteSig = `${siteContent.brandName}|${siteContent.packages.map((p) => p.priceGBP).join(',')}`;
                          const key = `${siteSig}::${lastSearchedQuery.toLowerCase().replace(/\s+/g, ' ')}`;
                          clientCacheRef.current.delete(key);
                          try {
                            localStorage.removeItem(`ai_search_v3:${key}`);
                          } catch {
                            // Ignore storage errors
                          }
                          void runGoogleAiSearch(lastSearchedQuery);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-rose-300 text-rose-800 hover:bg-rose-100 text-xs font-bold shrink-0 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Try again</span>
                      </button>
                    </div>
                  )}

                  {/* Streaming Google AI Overview Card */}
                  {!aiError && (
                    <div className="p-5 sm:p-6 bg-gradient-to-br from-sky-50 via-indigo-50/70 to-cyan-50 border-b border-sky-200">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        <div className="inline-flex items-center gap-2">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-500 to-cyan-500 text-white shadow-2xs">
                            <Sparkles className={`w-3.5 h-3.5 ${aiLoading ? 'animate-spin' : ''}`} />
                          </span>
                          <span className="text-xs font-extrabold uppercase tracking-wider text-blue-800">
                            {aiLoading && !aiStreamText ? sb.aiLoadingLabel : sb.aiOverviewTitle}
                          </span>
                        </div>
                      </div>

                      {aiLoading && !aiStreamText ? (
                        <div className="space-y-2.5 pt-1">
                          <div className="h-5 w-2/3 rounded-lg bg-sky-200/70 animate-pulse" />
                          <div className="h-3.5 w-full rounded bg-sky-200/60 animate-pulse" />
                          <div className="h-3.5 w-5/6 rounded bg-sky-200/60 animate-pulse" />
                        </div>
                      ) : (
                        <>
                          {parsedOverview.headline && (
                            <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                              {parsedOverview.headline}
                            </h3>
                          )}

                          {parsedOverview.summary && (
                            <p className="mt-2 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                              {parsedOverview.summary}
                              {aiLoading && (
                                <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-blue-500 animate-pulse rounded-xs" />
                              )}
                            </p>
                          )}

                          {parsedOverview.keyPoints.length > 0 && (
                            <ul className="mt-3.5 space-y-1.5">
                              {parsedOverview.keyPoints.map((point, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                                >
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {(parsedOverview.ctaPage || instantWebResults[0]) && (
                            <div className="mt-4 flex flex-wrap items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() =>
                                  navigateFromResult(
                                    parsedOverview.ctaPage ?? instantWebResults[0].entry.page,
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-xs"
                              >
                                <span>
                                  {parsedOverview.ctaLabel ??
                                    `View ${instantWebResults[0].entry.pageLabel}`}
                                </span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {/* People Also Search For */}
                  {relatedQueries.length > 0 && (
                    <div className="px-5 sm:px-6 py-3.5 bg-white border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-500 mb-2">
                        {sb.peopleAlsoHeading}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {relatedQueries.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => void runGoogleAiSearch(term)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-sky-50 hover:text-blue-700 border border-slate-200 hover:border-sky-200 transition-colors cursor-pointer"
                          >
                            <Search className="w-3 h-3 text-slate-400" />
                            <span>{term}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Instant Google-style Organic Search Results */}
                  {instantWebResults.length > 0 && (
                    <div className="divide-y divide-slate-100 bg-white">
                      {instantWebResults.map((item) => (
                        <button
                          key={item.entry.id}
                          type="button"
                          onClick={() => navigateFromResult(item.entry.page)}
                          className="w-full text-left px-5 sm:px-6 py-3.5 hover:bg-sky-50/50 transition-colors cursor-pointer group block"
                        >
                          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-sky-100 text-blue-700 shrink-0">
                              <Globe className="w-3 h-3" />
                            </span>
                            <span className="truncate font-medium">
                              {sb.organicDomainLabel} › {item.entry.page}
                            </span>
                          </div>
                          <p className="font-display text-base sm:text-lg font-bold text-blue-700 group-hover:underline leading-snug">
                            {item.entry.title}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                            {item.entry.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* Inappropriate Search Content Blocked Modal */}
      <AnimatePresence>
        {blockedModalOpen && (
          <motion.div
            key="blocked-search-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeBlockedModal}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="blocked-search-modal-title"
          >
            <motion.div
              key="blocked-search-card"
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white border-2 border-rose-300 rounded-3xl overflow-hidden shadow-[0_12px_0_0_rgba(225,29,72,0.22)]"
            >
              <div className="bg-rose-50 border-b-2 border-rose-200 px-6 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-5 h-5" />
                  </span>
                  <h2
                    id="blocked-search-modal-title"
                    className="font-display text-lg font-extrabold text-rose-950"
                  >
                    {sb.blockedTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeBlockedModal}
                  aria-label="Close blocked search dialog"
                  className="p-1.5 rounded-xl text-rose-700 hover:bg-rose-200/70 hover:text-rose-950 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <p className="font-display text-lg font-extrabold text-slate-900 leading-snug">
                  {sb.blockedHeadline}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {sb.blockedBody}
                </p>
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={closeBlockedModal}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold transition-colors cursor-pointer shadow-xs"
                  >
                    {sb.blockedOkButton}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
