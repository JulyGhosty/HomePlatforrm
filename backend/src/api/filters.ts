import { z } from 'zod';
import { CURRENCY_RATES } from '../seed/reference.js';

/** Empty strings from a form count as "not set". */
const blank = (v: unknown) => (v === '' ? undefined : v);
const optional = <T extends z.ZodTypeAny>(schema: T) => z.preprocess(blank, schema.optional());

export const LOCALES = ['en', 'ru'] as const;
export type Locale = (typeof LOCALES)[number];

export const SORTS = ['relevance', 'newest', 'price_asc', 'price_desc', 'reduced'] as const;
export type Sort = (typeof SORTS)[number];

/** Bedroom bucket tokens: `1` = studio or one bedroom, `2`, `3`, `4+`, or any `N` / `N+`. */
const bucket = z.string().regex(/^\d{1,2}\+?$/, 'bedroom bucket like 1, 2, 3, 4+');

export const filterSchema = z.object({
  locale: z.preprocess(blank, z.enum(LOCALES).default('en')),
  q: optional(z.string().trim().max(100)),
  operation: optional(z.enum(['rent', 'buy'])),
  rent_term: optional(z.enum(['long_term', 'short_term', 'daily'])),
  property_type: optional(z.enum(['apartment', 'house', 'commercial', 'land'])),
  bedrooms: optional(z.string().transform((s) => s.split(',').filter(Boolean)).pipe(z.array(bucket).max(8))),
  min_price: optional(z.coerce.number().nonnegative()),
  max_price: optional(z.coerce.number().positive()),
  currency: z.preprocess(blank, z.enum(['EUR', 'USD', 'GBP']).default('EUR')),
  city: optional(z.string().max(60)),
  area: optional(z.string().transform((s) => s.split(',').filter(Boolean)).pipe(z.array(z.string().max(60)).max(30))),
  /** Restrict to specific listings (the map uses this to open a pin or a stack of pins). */
  ids: optional(z.string().transform((s) => s.split(',').filter(Boolean)).pipe(z.array(z.string().uuid()).max(50))),
});
export type Filters = z.infer<typeof filterSchema>;

export const searchSchema = filterSchema.extend({
  sort: z.preprocess(blank, z.enum(SORTS).default('relevance')),
  page: z.preprocess(blank, z.coerce.number().int().min(1).max(500).default(1)),
  page_size: z.preprocess(blank, z.coerce.number().int().min(1).max(50).default(20)),
});
export type SearchQuery = z.infer<typeof searchSchema>;

export const mapSchema = filterSchema.extend({
  /** minLng,minLat,maxLng,maxLat */
  bbox: z
    .string()
    .transform((s) => s.split(',').map(Number))
    .pipe(z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90), z.number().min(-180).max(180), z.number().min(-90).max(90)])),
  zoom: z.preprocess(blank, z.coerce.number().min(0).max(22).default(12)),
});
export type MapQuery = z.infer<typeof mapSchema>;

/** Collects positional SQL parameters. */
export class Params {
  readonly values: unknown[] = [];
  add(value: unknown): string {
    this.values.push(value);
    return `$${this.values.length}`;
  }
}

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/** Inclusive bedroom range a bucket token stands for; `1` covers studios (0) and one-bedroom homes. */
export function bedroomRange(token: string): [number, number | null] {
  if (token === '1') return [0, 1];
  if (token.endsWith('+')) return [Number(token.slice(0, -1)), null];
  const n = Number(token);
  return [n, n];
}

/**
 * Build the WHERE clause shared by search and the map. The query must alias
 * `listings l`, `areas a` and `cities c`.
 */
export function buildWhere(f: Filters, p: Params): string {
  const where: string[] = [`l.status = 'active'`];
  if (f.operation) where.push(`l.operation = ${p.add(f.operation)}`);
  if (f.rent_term) where.push(`l.rent_term = ${p.add(f.rent_term)}`);
  if (f.property_type) where.push(`l.property_type = ${p.add(f.property_type)}`);

  if (f.bedrooms?.length) {
    const ors = f.bedrooms.map((token) => {
      const [lo, hi] = bedroomRange(token);
      return hi === null
        ? `l.bedrooms >= ${p.add(lo)}`
        : `l.bedrooms between ${p.add(lo)} and ${p.add(hi)}`;
    });
    where.push(`(${ors.join(' or ')})`);
  }

  // Price bounds are in the currency the user typed; compare in normalised EUR.
  const rate = CURRENCY_RATES[f.currency];
  if (f.min_price !== undefined) where.push(`l.price_eur_norm >= ${p.add(f.min_price * rate)}`);
  if (f.max_price !== undefined) where.push(`l.price_eur_norm <= ${p.add(f.max_price * rate)}`);

  if (f.ids?.length) where.push(`l.id = any(${p.add(f.ids)}::uuid[])`);
  if (f.city) where.push(`c.slug = ${p.add(f.city)}`);
  if (f.area?.length) where.push(`a.slug = any(${p.add(f.area)}::text[])`);

  if (f.q) {
    for (const token of f.q.split(/\s+/).filter(Boolean).slice(0, 6)) {
      const like = p.add(`%${escapeLike(token)}%`);
      where.push(
        `(l.address ilike ${like} or a.name_en ilike ${like} or a.name_ru ilike ${like}
          or c.name_en ilike ${like} or c.name_ru ilike ${like}
          or exists (select 1 from listing_texts t where t.listing_id = l.id
                     and (t.title ilike ${like} or t.description ilike ${like})))`,
      );
    }
  }
  return where.join('\n and ');
}
