import type { Currency, Operation, PropertyType, RentTerm, Sort } from '../api/types';

/** The search filter set shared by Search, Results, Map and the assistant. */
export interface Filters {
  q?: string;
  operation?: Operation;
  rentTerm?: RentTerm;
  propertyType?: PropertyType;
  /** Bedroom buckets, OR'd together: `1` (studio or one bedroom), `2`, `3`, `4+`. Empty = any. */
  bedrooms: string[];
  minPrice?: number;
  maxPrice?: number;
  currency: Currency;
  city?: string;
  areas: string[];
  sort: Sort;
}

export const EMPTY_FILTERS: Filters = { bedrooms: [], currency: 'EUR', areas: [], sort: 'relevance' };

export const BEDROOM_BUCKETS = ['1', '2', '3', '4+'] as const;
export const PROPERTY_TYPE_CHIPS: PropertyType[] = ['apartment', 'house', 'commercial'];
export const RENT_TERMS: RentTerm[] = ['long_term', 'short_term', 'daily'];
export const SORTS: Sort[] = ['relevance', 'newest', 'price_asc', 'price_desc', 'reduced'];

/** Buckets in ascending order, so a label never depends on which chip was tapped first. */
export function sortBuckets(buckets: string[]): string[] {
  const floor = (b: string) => (b === '1' ? 0 : parseInt(b, 10));
  return [...buckets].sort((a, b) => floor(a) - floor(b) || a.localeCompare(b));
}

/** Query string for the API. Only filters that are set are sent. */
export function toQueryParams(f: Filters, extra: Record<string, string | number | undefined> = {}): URLSearchParams {
  const p = new URLSearchParams();
  const put = (k: string, v: string | number | undefined | null) => {
    if (v !== undefined && v !== null && `${v}` !== '') p.set(k, `${v}`);
  };
  put('q', f.q?.trim());
  put('operation', f.operation);
  put('rent_term', f.operation === 'buy' ? undefined : f.rentTerm);
  put('property_type', f.propertyType);
  if (f.bedrooms.length) put('bedrooms', sortBuckets(f.bedrooms).join(','));
  put('min_price', f.minPrice);
  put('max_price', f.maxPrice);
  if (f.minPrice !== undefined || f.maxPrice !== undefined) put('currency', f.currency);
  put('city', f.city);
  if (f.areas.length) put('area', f.areas.join(','));
  put('sort', f.sort === 'relevance' ? undefined : f.sort);
  for (const [k, v] of Object.entries(extra)) put(k, v);
  return p;
}

/** Number of filters in force — for the badge on the "Filters" button. Sort does not count. */
export function activeFilterCount(f: Filters): number {
  return [
    f.q?.trim(),
    f.operation,
    f.rentTerm,
    f.propertyType,
    f.bedrooms.length > 0,
    f.minPrice !== undefined || f.maxPrice !== undefined,
    f.city,
    f.areas.length > 0,
  ].filter(Boolean).length;
}
