import { describe, expect, it } from 'vitest';
import { translate } from '../i18n';
import { formatArea, formatCompact, formatPinPrice, formatPrice } from './format';

const tEn = (k: Parameters<typeof translate>[1]) => translate('en', k);
const tRu = (k: Parameters<typeof translate>[1]) => translate('ru', k);

describe('formatPrice', () => {
  it('formats a monthly rent with the period', () => {
    expect(formatPrice({ amount: 1200, currency: 'EUR', period: 'month' }, 'en', tEn)).toBe('€1,200 /mo');
  });

  it('formats a sale price without a period', () => {
    expect(formatPrice({ amount: 450000, currency: 'USD', period: 'total' }, 'en', tEn)).toBe('$450,000');
  });

  it('uses the right currency symbol and period word per language', () => {
    const ru = formatPrice({ amount: 95, currency: 'GBP', period: 'day' }, 'ru', tRu);
    expect(ru).toContain('£');
    expect(ru).toContain('/сутки');
  });
});

describe('formatCompact', () => {
  it.each([
    [84_000, '84,000'],
    [99_999, '99,999'],
    [150_000, '150K'],
    [999_500, '1M'],
    [1_100_000, '1.1M'],
    [12_000_000, '12M'],
  ])('%i → %s', (n, expected) => {
    expect(formatCompact(n, 'en')).toBe(expected);
  });

  it('keeps K and M Latin in Russian, with a decimal comma', () => {
    expect(formatCompact(1_100_000, 'ru')).toBe('1,1M');
    expect(formatCompact(215_000, 'ru')).toBe('215K');
  });
});

describe('formatPinPrice and formatArea', () => {
  it('puts the symbol before a compact amount', () => {
    expect(formatPinPrice({ amount: 450000, currency: 'EUR', period: 'total' }, 'en')).toBe('€450K');
  });

  it('writes square metres in the UI language', () => {
    expect(formatArea(74.5, 'en')).toBe('74.5 m²');
    expect(formatArea(74.5, 'ru')).toContain('м²');
  });
});
