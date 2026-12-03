import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { de } from './de';
import { en } from './en';
import { fr } from './fr';
import { es } from './es';
import { nl } from './nl';
import { LocaleContext, type Language, type LocaleContextValue } from './LocaleContext';
import { localizedPath, parsePublicRoute } from '../seo/routes';

const dictionaries = { de, en, fr, es, nl };
const storageKey = 'series-creator-locale';

function detectLocale(): Language {
  const route = parsePublicRoute(window.location.pathname);
  if (route) return route.language;
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored && Object.hasOwn(dictionaries, stored)) return stored as Language;
  } catch {
    // Fall back to browser language when localStorage is blocked.
  }
  const browserLocale = window.navigator.language.toLowerCase().split('-')[0];
  return Object.hasOwn(dictionaries, browserLocale) ? browserLocale as Language : 'de';
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setCurrentLocale] = useState<Language>(detectLocale);

  useEffect(() => {
    const syncLocaleWithUrl = () => {
      const route = parsePublicRoute(window.location.pathname);
      if (route) setCurrentLocale(route.language);
    };
    window.addEventListener('popstate', syncLocaleWithUrl);
    return () => window.removeEventListener('popstate', syncLocaleWithUrl);
  }, []);

  const setLocale = (next: Language) => {
    const route = parsePublicRoute(window.location.pathname);
    if (route) {
      const nextPath = localizedPath(route.path, next);
      if (nextPath !== window.location.pathname) {
        window.history.pushState(null, '', nextPath);
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    }
    setCurrentLocale(next);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, locale);
    } catch {
      // Locale selection still works for the current render.
    }
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      t: dictionaries[locale],
    }),
    [locale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}
