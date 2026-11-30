import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { doc, getDoc } from '@firebase/firestore';
import { db } from '../firebase';
import {
  DEFAULT_SITE_CONTENT,
  normalizeSiteContent,
  SiteContent,
} from '../utils/siteContent';

export const SITE_CONTENT_UPDATED_EVENT = 'bailey-site-content-updated';
const SITE_CONTENT_CACHE_KEY = 'bailey_site_content_cache_v1';
const CACHE_TTL_MS = 120_000;

interface SiteContentContextValue {
  siteContent: SiteContent;
  contentLoading: boolean;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  siteContent: DEFAULT_SITE_CONTENT,
  contentLoading: false,
});

function readCachedSiteContent(): { content: SiteContent; fresh: boolean } | null {
  try {
    const raw = sessionStorage.getItem(SITE_CONTENT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt?: number; data?: unknown };
    if (!parsed || typeof parsed !== 'object' || !parsed.data) return null;
    const content = normalizeSiteContent(parsed.data);
    const fresh = typeof parsed.savedAt === 'number' && Date.now() - parsed.savedAt < CACHE_TTL_MS;
    return { content, fresh };
  } catch {
    return null;
  }
}

export function writeCachedSiteContent(content: SiteContent) {
  try {
    sessionStorage.setItem(
      SITE_CONTENT_CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), data: content }),
    );
  } catch {
    // Ignore storage issues
  }
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const initialCache = readCachedSiteContent();
  const [siteContent, setSiteContent] = useState<SiteContent>(
    initialCache ? initialCache.content : DEFAULT_SITE_CONTENT,
  );
  const [contentLoading, setContentLoading] = useState<boolean>(!initialCache?.fresh);

  useEffect(() => {
    const handleLocalUpdate = (ev: Event) => {
      const custom = ev as CustomEvent<SiteContent>;
      if (custom.detail) {
        const normalized = normalizeSiteContent(custom.detail);
        setSiteContent(normalized);
        writeCachedSiteContent(normalized);
      }
    };
    window.addEventListener(SITE_CONTENT_UPDATED_EVENT, handleLocalUpdate);

    if (initialCache?.fresh) {
      setContentLoading(false);
      return () => {
        window.removeEventListener(SITE_CONTENT_UPDATED_EVENT, handleLocalUpdate);
      };
    }

    sessionStorage.removeItem(SITE_CONTENT_CACHE_KEY);
    let cancelled = false;
    const contentRef = doc(db, 'siteContent', 'config');
    void getDoc(contentRef)
      .then((snap) => {
        if (cancelled) return;
        if (!snap.exists()) {
          setSiteContent(DEFAULT_SITE_CONTENT);
          writeCachedSiteContent(DEFAULT_SITE_CONTENT);
          setContentLoading(false);
          return;
        }
        const rawData = snap.data();
        const next = normalizeSiteContent(rawData);
        setSiteContent(next);
        writeCachedSiteContent(next);
        setContentLoading(false);
      })
      .catch(async () => {
        try {
          const res = await fetch('/api/site-content');
          if (!res.ok) throw new Error('fallback failed');
          const json = (await res.json()) as { content?: unknown };
          if (!cancelled && json?.content) {
            const next = normalizeSiteContent(json.content);
            setSiteContent(next);
            writeCachedSiteContent(next);
          }
        } catch {
          // Keep default site content cleanly
        } finally {
          if (!cancelled) setContentLoading(false);
        }
      });

    return () => {
      cancelled = true;
      window.removeEventListener(SITE_CONTENT_UPDATED_EVENT, handleLocalUpdate);
    };
  }, []);

  return (
    <SiteContentContext.Provider value={{ siteContent, contentLoading }}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContentContextValue {
  return useContext(SiteContentContext);
}
