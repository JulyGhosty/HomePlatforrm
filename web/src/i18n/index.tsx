import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { messages, type MessageKey } from './messages';
import { LOCALES, type Entry, type Locale } from './types';

export type { Locale } from './types';
export type { MessageKey } from './messages';

const STORAGE_KEY = 'hp.locale';

/** `null` means "follow the browser". */
export type LocalePreference = Locale | null;

export type Vars = Record<string, string | number>;
export type TFunction = (key: MessageKey, vars?: Vars) => string;

/** Pure translator, exported for tests and for code that runs outside React. */
export function translate(locale: Locale, key: MessageKey, vars: Vars = {}): string {
  const entry: Entry = messages[key][locale];
  let text: string;
  if (typeof entry === 'string') {
    text = entry;
  } else {
    const count = Number(vars.count ?? 0);
    const form = new Intl.PluralRules(locale).select(count);
    // Intl may also answer "zero"/"two" for languages we do not ship; those fall back to `other`.
    text = (entry as Record<string, string | undefined>)[form] ?? entry.other;
  }
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

function detectLocale(): Locale {
  const langs = typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language]);
  for (const l of langs) {
    const base = l.slice(0, 2).toLowerCase();
    if ((LOCALES as readonly string[]).includes(base)) return base as Locale;
  }
  return 'en';
}

function readPreference(): LocalePreference {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return (LOCALES as readonly string[]).includes(v ?? '') ? (v as Locale) : null;
  } catch {
    return null;
  }
}

interface I18nValue {
  locale: Locale;
  preference: LocalePreference;
  setPreference: (p: LocalePreference) => void;
  t: TFunction;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<LocalePreference>(readPreference);
  const locale = preference ?? detectLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setPreference = useCallback((p: LocalePreference) => {
    setPreferenceState(p);
    try {
      if (p) localStorage.setItem(STORAGE_KEY, p);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable: the choice just lasts for this session */
    }
  }, []);

  const value = useMemo<I18nValue>(
    () => ({ locale, preference, setPreference, t: (key, vars) => translate(locale, key, vars) }),
    [locale, preference, setPreference],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}

export const useT = (): TFunction => useI18n().t;
