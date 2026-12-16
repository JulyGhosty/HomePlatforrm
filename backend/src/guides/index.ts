import type { Locale } from '../api/filters.js';
import { BUY_GUIDES } from './buy.js';
import { RENT_GUIDES } from './rent.js';
import type { Block, GuideCard, GuideCategory, GuideTopic } from './types.js';

export type { GuideCategory, GuideTopic } from './types.js';

export const ALL_GUIDES: GuideCard[] = [...RENT_GUIDES, ...BUY_GUIDES];

export type LocalisedBlock =
  | { type: 'p' | 'h'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'callout'; tone: 'tip' | 'warn'; text: string };

export interface GuideSummaryDto {
  id: string;
  topic: GuideTopic;
  category: GuideCategory;
  featured: boolean;
  readMinutes: number;
  title: string;
  summary: string;
}

export interface GuideDto extends GuideSummaryDto {
  body: LocalisedBlock[];
}

const localiseBlock = (b: Block, locale: Locale): LocalisedBlock => {
  switch (b.type) {
    case 'ul':
    case 'ol':
      return { type: b.type, items: b.items[locale] };
    case 'callout':
      return { type: 'callout', tone: b.tone, text: b.text[locale] };
    default:
      return { type: b.type, text: b.text[locale] };
  }
};

const summarise = (g: GuideCard, locale: Locale): GuideSummaryDto => ({
  id: g.id,
  topic: g.topic,
  category: g.category,
  featured: g.featured ?? false,
  readMinutes: g.readMinutes,
  title: g.title[locale],
  summary: g.summary[locale],
});

export function listGuides(locale: Locale, topic?: GuideTopic): GuideSummaryDto[] {
  return ALL_GUIDES.filter((g) => !topic || g.topic === topic).map((g) => summarise(g, locale));
}

export function getGuide(id: string, locale: Locale): GuideDto | null {
  const g = ALL_GUIDES.find((x) => x.id === id);
  return g ? { ...summarise(g, locale), body: g.body.map((b) => localiseBlock(b, locale)) } : null;
}
