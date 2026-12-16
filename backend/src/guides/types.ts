import type { Locale } from '../api/filters.js';

/** A text that exists in every supported language — the type makes a missing translation a compile error. */
export type L10n = Record<Locale, string>;
export type L10nList = Record<Locale, string[]>;

export type Block =
  | { type: 'p'; text: L10n }
  | { type: 'h'; text: L10n }
  | { type: 'ul'; items: L10nList }
  | { type: 'ol'; items: L10nList }
  | { type: 'callout'; tone: 'tip' | 'warn'; text: L10n };

export type GuideTopic = 'rent' | 'buy';
export type GuideCategory = 'overview' | 'advice' | 'checklist' | 'warning' | 'howto' | 'reference';

export interface GuideCard {
  id: string;
  topic: GuideTopic;
  category: GuideCategory;
  featured?: boolean;
  readMinutes: number;
  title: L10n;
  summary: L10n;
  body: Block[];
}

export const p = (en: string, ru: string): Block => ({ type: 'p', text: { en, ru } });
export const h = (en: string, ru: string): Block => ({ type: 'h', text: { en, ru } });
export const ul = (en: string[], ru: string[]): Block => ({ type: 'ul', items: { en, ru } });
export const ol = (en: string[], ru: string[]): Block => ({ type: 'ol', items: { en, ru } });
export const tip = (en: string, ru: string): Block => ({ type: 'callout', tone: 'tip', text: { en, ru } });
export const warn = (en: string, ru: string): Block => ({ type: 'callout', tone: 'warn', text: { en, ru } });
