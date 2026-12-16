export type Locale = 'en' | 'ru';
export const LOCALES: readonly Locale[] = ['en', 'ru'];

/** A plain string, or plural forms chosen by `{count}` via Intl.PluralRules. */
export type Entry = string | { one?: string; few?: string; many?: string; other: string };

/**
 * One message, both languages side by side. Keeping the languages in one object
 * makes a missing translation a compile error rather than a blank in the UI.
 */
export type Msg = Record<Locale, Entry>;
