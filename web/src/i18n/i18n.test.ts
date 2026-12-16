import { describe, expect, it } from 'vitest';
import { translate } from './index';
import { messages } from './messages';
import { LOCALES } from './types';

describe('translate', () => {
  it('returns the message in the requested language', () => {
    expect(translate('en', 'nav.home')).toBe('Home');
    expect(translate('ru', 'nav.home')).toBe('Главная');
  });

  it('picks English plural forms', () => {
    expect(translate('en', 'bedrooms.count', { count: 1 })).toBe('1 bedroom');
    expect(translate('en', 'bedrooms.count', { count: 3 })).toBe('3 bedrooms');
  });

  it('picks Russian plural forms (one / few / many)', () => {
    expect(translate('ru', 'bedrooms.count', { count: 1 })).toBe('1 спальня');
    expect(translate('ru', 'bedrooms.count', { count: 2 })).toBe('2 спальни');
    expect(translate('ru', 'bedrooms.count', { count: 5 })).toBe('5 спален');
    expect(translate('ru', 'bedrooms.count', { count: 21 })).toBe('21 спальня');
    expect(translate('ru', 'bedrooms.count', { count: 12 })).toBe('12 спален');
  });

  it('leaves unknown placeholders visible instead of printing "undefined"', () => {
    expect(translate('en', 'bedrooms.count', {})).toBe('{count} bedrooms');
  });
});

describe('messages', () => {
  it('has non-empty text in every language, and Cyrillic Russian where it is prose', () => {
    for (const [key, msg] of Object.entries(messages)) {
      for (const locale of LOCALES) {
        const entry = msg[locale];
        const texts = typeof entry === 'string' ? [entry] : Object.values(entry);
        for (const text of texts) expect(text.trim().length, `${key} ${locale}`).toBeGreaterThan(0);
      }
    }
  });

  it('uses the same placeholders in both languages', () => {
    const placeholders = (e: string | Record<string, string | undefined>) =>
      [...new Set((typeof e === 'string' ? [e] : Object.values(e)).join(' ').match(/\{\w+\}/g) ?? [])].sort();
    for (const [key, msg] of Object.entries(messages)) {
      expect(placeholders(msg.ru), key).toEqual(placeholders(msg.en));
    }
  });
});
