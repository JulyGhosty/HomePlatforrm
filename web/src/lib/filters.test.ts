import { describe, expect, it } from 'vitest';
import { activeFilterCount, EMPTY_FILTERS, sortBuckets, toQueryParams } from './filters';

describe('toQueryParams', () => {
  it('sends nothing for empty filters', () => {
    expect(toQueryParams(EMPTY_FILTERS).toString()).toBe('');
  });

  it('sends only the filters that are set, with bedrooms in ascending order', () => {
    const p = toQueryParams({
      ...EMPTY_FILTERS,
      operation: 'rent',
      bedrooms: ['4+', '1', '2'],
      maxPrice: 1500,
      areas: ['alfama', 'baixa'],
      sort: 'price_asc',
    });
    expect(Object.fromEntries(p)).toEqual({
      operation: 'rent',
      bedrooms: '1,2,4+',
      max_price: '1500',
      currency: 'EUR',
      area: 'alfama,baixa',
      sort: 'price_asc',
    });
  });

  it('drops the rent term for purchases and ignores blank text', () => {
    const p = toQueryParams({ ...EMPTY_FILTERS, operation: 'buy', rentTerm: 'daily', q: '   ' });
    expect(p.has('rent_term')).toBe(false);
    expect(p.has('q')).toBe(false);
  });

  it('adds extra parameters such as paging', () => {
    expect(toQueryParams(EMPTY_FILTERS, { page: 2, locale: 'ru', skipped: undefined }).toString()).toBe('page=2&locale=ru');
  });
});

describe('sortBuckets / activeFilterCount', () => {
  it('orders buckets numerically with 4+ after 3', () => {
    expect(sortBuckets(['4+', '2', '1', '3'])).toEqual(['1', '2', '3', '4+']);
  });

  it('counts a price range once and ignores sort', () => {
    expect(activeFilterCount({ ...EMPTY_FILTERS, minPrice: 1, maxPrice: 2, sort: 'newest' })).toBe(1);
    expect(activeFilterCount({ ...EMPTY_FILTERS, operation: 'rent', bedrooms: ['1'], areas: ['x'] })).toBe(3);
  });
});
