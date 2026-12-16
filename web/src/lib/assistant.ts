import type { AppConfig, Currency, Operation, PropertyType, RentTerm, Sort } from '../api/types';
import type { Filters } from './filters';

/**
 * Turns a sentence such as "2-bedroom in Alfama under €1,500" (or its Russian
 * equivalent) into search filters. Pure and deterministic: no network, no model.
 * It understands a fixed vocabulary and says honestly when it found nothing.
 */
export interface ParsedRequest {
  /** Only the filters the sentence mentioned. */
  filters: Partial<Filters>;
  /** True when the sentence asks to forget everything said so far. */
  reset: boolean;
  /** Number of distinct things recognised; 0 means the sentence was not understood. */
  recognised: number;
}

const L = '\\p{L}\\p{N}';
/** `\b` only knows ASCII, so word edges are spelled out with lookarounds. */
const start = `(?<![${L}])`;
const end = `(?![${L}])`;
const word = (body: string) => new RegExp(`${start}(?:${body})${end}`, 'iu');

/** Lower-case, no diacritics, "ё" as "е", one space between words. */
export function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, (m) => (m === '̆' ? m : '')) // keep Russian "й" intact
    .normalize('NFC')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[  ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const RESET = word('start over|reset|clear everything|new search|forget (?:it|that|everything)|начать заново|начать сначала|начни сначала|заново|сбросить|забудь');

const OPERATION: [Operation, RegExp][] = [
  ['buy', word('buy|buying|purchase|for sale|on sale|sale|купить|куплю|покупк\\p{L}*|продаж\\p{L}*|на продажу')],
  ['rent', word('rent|renting|rental|to let|for rent|снять|сниму|аренд\\p{L}*|в наем|внаем|съем|сдается')],
];

const RENT_TERM: [RentTerm, RegExp][] = [
  ['daily', word('daily|per night|nightly|a night|посуточн\\p{L}*|на сутки|по суткам')],
  ['short_term', word('short[- ]?term|short[- ]let|holiday|краткосрочн\\p{L}*|на короткий срок')],
  ['long_term', word('long[- ]?term|долгосрочн\\p{L}*|на длительный срок|надолго')],
];

const STUDIO = word('studio|студи\\p{L}*');
const PROPERTY: [PropertyType, RegExp][] = [
  ['commercial', word('commercial|office|offices|shop|shops|retail|warehouse|коммерческ\\p{L}*|офис\\p{L}*|магазин\\p{L}*|склад\\p{L}*|помещени\\p{L}*')],
  ['house', word('house|houses|villa|villas|townhouse|дом|дома|домик\\p{L}*|вилл\\p{L}*|коттедж\\p{L}*|таунхаус\\p{L}*')],
  ['apartment', word('apartment|apartments|flat|flats|apt|квартир\\p{L}*|апартамент\\p{L}*|студи\\p{L}*|однушк\\p{L}*|двушк\\p{L}*|трешк\\p{L}*')],
];

const SORT: [Sort, RegExp][] = [
  ['price_asc', word('cheapest|lowest price|самые дешевые|самое дешевое|подешевле|сначала дешевые')],
  ['reduced', word('price drops?|reduced|price cuts?|со снижением цены|цена снижена|снизили цену|снижен\\p{L}*')],
  ['newest', word('newest|latest|most recent|just listed|самые новые|сначала новые|сначала свежие|новые|свежие|новинки|недавние')],
];

const CURRENCY: [Currency, RegExp][] = [
  ['EUR', /€|(?<![\p{L}])(?:eur|euros?|евро)(?![\p{L}])/iu],
  ['USD', /\$|(?<![\p{L}])(?:usd|dollars?|bucks|долл\p{L}*|баксов?)(?![\p{L}])/iu],
  ['GBP', /£|(?<![\p{L}])(?:gbp|pounds?|фунт\p{L}*)(?![\p{L}])/iu],
];

const CUR = '(?:€|\\$|£|eur|euros?|евро|usd|dollars?|долл\\p{L}*|gbp|pounds?|фунт\\p{L}*)';
/** 1500 · 1,500 · 1 500 · 1.500 · 1.5 — with an optional "k"/"m" multiplier. */
/** Not followed by a bedroom word, so "up to 3 bedrooms" is not a price of 3. */
const NOT_BEDS = '(?!\\d)(?!\\s*-?\\s*(?:bed(?:room)?s?|bdrms?|br|bhk|спальн\\p{L}*|комн\\p{L}*)(?![\\p{L}\\p{N}]))';
const AMOUNT = '(\\d{1,3}(?:[ ,.]\\d{3})+|\\d+(?:[.,]\\d+)?)\\s*(k|к|тыс\\p{L}*|m|млн\\p{L}*)?' + NOT_BEDS;
const AMT = `(?:${CUR}\\s*)?${AMOUNT}\\s*(?:${CUR})?`;

const MAX_WORDS = 'under|below|up to|upto|max|maximum|at most|no more than|less than|within|cheaper than|до|не более|не дороже|дешевле|меньше|максимум|не выше|бюджет';
const MIN_WORDS = 'over|above|from|at least|min|minimum|more than|starting at|от|не менее|не дешевле|дороже|больше|минимум|свыше';

function toNumber(raw: string, suffix: string | undefined): number | undefined {
  let digits = raw;
  if (/^\d{1,3}([ ,.]\d{3})+$/.test(raw)) digits = raw.replace(/[ ,.]/g, '');
  else digits = raw.replace(',', '.');
  let n = Number(digits);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  const s = suffix?.toLowerCase();
  if (s) n *= s === 'm' || s.startsWith('млн') ? 1_000_000 : 1_000;
  return Math.round(n);
}

interface PriceResult {
  min?: number;
  max?: number;
  currency?: Currency;
  rest: string;
}

/** Finds a price or price range and returns the text with that part blanked out. */
function extractPrice(text: string): PriceResult {
  let rest = text;
  let min: number | undefined;
  let max: number | undefined;
  let consumed = false;
  const take = (re: RegExp, fn: (m: RegExpMatchArray) => void) => {
    const m = rest.match(re);
    if (!m || m.index === undefined) return false;
    fn(m);
    rest = rest.slice(0, m.index) + ' ' + rest.slice(m.index + m[0].length);
    consumed = true;
    return true;
  };
  const amt = (m: RegExpMatchArray, i: number) => toNumber(m[i]!, m[i + 1]);

  // "between 1000 and 1500", "from 1000 to 1500", "от 1000 до 1500", "1000-1500 €"
  const range = new RegExp(
    `${start}(?:between|from|от|в пределах от)\\s*${AMT}\\s*(?:and|to|до|и|-|–)\\s*${AMT}`,
    'iu',
  );
  const dash = new RegExp(`${start}${AMOUNT}\\s*(?:-|–|—)\\s*${AMOUNT}\\s*${CUR}`, 'iu');
  const gotRange =
    take(range, (m) => {
      min = amt(m, 1);
      max = amt(m, 3);
    }) ||
    take(dash, (m) => {
      min = amt(m, 1);
      max = amt(m, 3);
    });

  if (!gotRange) {
    take(new RegExp(`${start}(?:${MAX_WORDS})\\s*${AMT}`, 'iu'), (m) => {
      max = amt(m, 1);
    });
    take(new RegExp(`${start}(?:${MIN_WORDS})\\s*${AMT}`, 'iu'), (m) => {
      min = amt(m, 1);
    });
    // A bare amount only counts when a currency sign says it is money: "€1500", "1500 евро".
    if (min === undefined && max === undefined) {
      take(new RegExp(`${CUR}\\s*${AMOUNT}|${AMOUNT}\\s*${CUR}`, 'iu'), (m) => {
        max = m[1] ? toNumber(m[1], m[2]) : toNumber(m[3]!, m[4]);
      });
    }
  }
  if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min];

  let currency: Currency | undefined;
  if (consumed) {
    for (const [code, re] of CURRENCY) if (re.test(text)) currency ??= code;
  }
  return { min, max, currency, rest };
}

const NUMBER_WORDS: Record<string, string> = {
  one: '1', two: '2', three: '3', four: '4', five: '5',
  одна: '1', одно: '1', одну: '1', одной: '1', две: '2', два: '2', двух: '2', три: '3', трех: '3', четыре: '4', четырех: '4', пять: '5',
};
const BED = '(?:bed(?:room)?s?|bdrms?|br|bhk|спальн\\p{L}*|комнатн\\p{L}*|комн\\p{L}*|к\\.?)';
const BED_NUM = `(\\d\\+?|${Object.keys(NUMBER_WORDS).join('|')})`;

/** "2 bedrooms", "2-3 bed", "1 or 2 br", "3+ спальни", "двухкомнатная", "T2". */
function extractBedrooms(text: string): { buckets: string[]; rest: string } {
  const buckets = new Set<string>();
  let rest = text;
  const digitOf = (token: string) => NUMBER_WORDS[token.toLowerCase()] ?? token;
  const bucket = (token: string) => {
    const digit = digitOf(token);
    if (digit === '0') buckets.add('1'); // a "0 bedroom" is a studio, which the 1 bucket covers
    else if (digit.endsWith('+')) buckets.add(Number(digit.slice(0, -1)) >= 4 ? '4+' : digit.slice(0, -1));
    else buckets.add(Number(digit) >= 4 ? '4+' : digit);
  };
  const cut = (m: RegExpMatchArray) => {
    rest = rest.slice(0, m.index) + ' ' + rest.slice(m.index! + m[0].length);
  };

  // A range: "2-3 bedrooms", "2 to 4 bed".
  const range = new RegExp(`${start}(\\d)\\s*(?:-|–|to|до)\\s*(\\d)\\+?\\s*-?\\s*${BED}${end}`, 'iu');
  for (let m = rest.match(range); m; m = rest.match(range)) {
    const lo = Number(m[1]);
    const hi = Number(m[2]);
    for (let n = Math.min(lo, hi); n <= Math.max(lo, hi); n++) bucket(`${n}`);
    cut(m);
  }
  // A list: "2 bedrooms", "1 or 2 br", "2, 3 or 4 спальни".
  const more = `(?:\\s*(?:,|/|or|and|или|и)\\s*${BED_NUM})*`;
  const list = new RegExp(`${start}${BED_NUM}${more}\\s*-?\\s*${BED}${end}`, 'iu');
  for (let m = rest.match(list); m; m = rest.match(list)) {
    for (const x of m[0].matchAll(new RegExp(BED_NUM, 'giu'))) bucket(x[1]!);
    cut(m);
  }
  // Compact forms: "T2" (Portuguese listings), "однокомнатная", "двухкомнатная", "двушка".
  for (const m of rest.matchAll(new RegExp(`${start}t([0-5])${end}`, 'giu'))) bucket(m[1]!);
  const prefixed: [RegExp, string][] = [
    [word('одно\\p{L}*комнатн\\p{L}*|однушк\\p{L}*'), '1'],
    [word('двух\\p{L}*комнатн\\p{L}*|двушк\\p{L}*'), '2'],
    [word('трех\\p{L}*комнатн\\p{L}*|трешк\\p{L}*'), '3'],
    [word('четырех\\p{L}*комнатн\\p{L}*'), '4'],
  ];
  for (const [re, n] of prefixed) if (re.test(rest)) bucket(n);
  return { buckets: [...buckets], rest };
}

/** Name → regex. Russian names are matched by stem so "в Алфаме" finds "Алфама". */
function placePattern(name: string): RegExp | null {
  const n = normalise(name);
  if (!n) return null;
  const words = n.split(' ');
  const last = words[words.length - 1]!;
  const cyrillic = /[а-я]/.test(last);
  const stem = cyrillic && last.length > 4 ? last.replace(/[аяыиеуюоь]$/, '') : last;
  const body = [...words.slice(0, -1), stem].map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+');
  return new RegExp(`${start}${body}${cyrillic ? `[${L}]{0,3}` : ''}${end}`, 'iu');
}

function extractPlaces(
  text: string,
  config: Pick<AppConfig, 'cities' | 'areas'>,
): { city?: string; areas: string[]; rest: string } {
  let rest = text;
  const areas: string[] = [];
  const cities: string[] = [];

  // Longest names first, so "Cascais Centre" is read before "Cascais".
  const entries = [
    ...config.areas.map((p) => ({ kind: 'area' as const, slug: p.slug, city: p.citySlug, names: [p.nameEn, p.nameRu] })),
    ...config.cities.map((p) => ({ kind: 'city' as const, slug: p.slug, city: p.slug, names: [p.nameEn, p.nameRu] })),
  ];
  const candidates = entries
    .flatMap((e) => e.names.filter(Boolean).map((name) => ({ ...e, name: normalise(name) })))
    .sort((a, b) => b.name.length - a.name.length);

  const at = new Map<string, number>();
  for (const c of candidates) {
    const re = placePattern(c.name);
    const m = re && rest.match(re);
    if (!m || m.index === undefined) continue;
    // Blank the match out at the same length, so later positions still mean the same thing.
    rest = rest.slice(0, m.index) + ' '.repeat(m[0].length) + rest.slice(m.index + m[0].length);
    const key = `${c.kind}:${c.slug}`;
    if (!at.has(key)) at.set(key, m.index);
    if (c.kind === 'area') {
      if (!areas.includes(c.slug)) areas.push(c.slug);
      if (!cities.includes(c.city)) cities.push(c.city);
    } else if (!cities.includes(c.slug)) {
      cities.push(c.slug);
    }
  }
  // In the order they were mentioned.
  areas.sort((x, y) => at.get(`area:${x}`)! - at.get(`area:${y}`)!);
  // Neighbourhoods all in one city imply that city; across cities the areas alone decide.
  return { city: cities.length === 1 ? cities[0] : undefined, areas, rest };
}

export function parseRequest(input: string, config: Pick<AppConfig, 'cities' | 'areas'>): ParsedRequest {
  const filters: Partial<Filters> = {};
  let recognised = 0;
  const found = () => (recognised += 1);
  let text = normalise(input);

  const reset = RESET.test(text);
  if (reset) text = text.replace(RESET, ' ');

  const price = extractPrice(text);
  text = price.rest;
  if (price.min !== undefined) filters.minPrice = price.min;
  if (price.max !== undefined) filters.maxPrice = price.max;
  if (price.min !== undefined || price.max !== undefined) {
    found();
    if (price.currency) filters.currency = price.currency;
  }

  const beds = extractBedrooms(text);
  text = beds.rest;
  if (beds.buckets.length) {
    filters.bedrooms = beds.buckets;
    found();
  }

  const places = extractPlaces(text, config);
  text = places.rest;
  if (places.areas.length) {
    filters.areas = places.areas;
    found();
  }
  if (places.city) {
    filters.city = places.city;
    if (!places.areas.length) found();
  } else if (places.areas.length) {
    filters.city = undefined;
  }

  for (const [term, re] of RENT_TERM) {
    if (re.test(text)) {
      filters.rentTerm = term;
      filters.operation = 'rent';
      found();
      break;
    }
  }
  if (!filters.operation) {
    // "rent or buy" says nothing about which one is wanted.
    const ops = OPERATION.filter(([, re]) => re.test(text));
    if (ops.length === 1) {
      filters.operation = ops[0]![0];
      found();
    }
  }

  for (const [type, re] of PROPERTY) {
    if (re.test(text)) {
      filters.propertyType = type;
      found();
      break;
    }
  }
  // A studio is a flat with no separate bedroom, which the "1" bucket covers.
  if (STUDIO.test(text)) {
    filters.propertyType ??= 'apartment';
    filters.bedrooms = [...new Set([...(filters.bedrooms ?? []), '1'])];
    if (!beds.buckets.length) found();
  }

  for (const [sort, re] of SORT) {
    if (re.test(text)) {
      filters.sort = sort;
      found();
      break;
    }
  }

  if (reset) found();
  return { filters, reset, recognised };
}

/**
 * Applies a parsed sentence on top of what was asked before: what the sentence mentions
 * is replaced, everything else is kept — unless it asks to start over.
 */
export function applyRequest(base: Filters, parsed: ParsedRequest, empty: Filters): Filters {
  const from = parsed.reset ? { ...empty, sort: base.sort } : base;
  const next: Filters = { ...from, ...parsed.filters };
  // Naming other neighbourhoods drops the previous ones; naming only a new city drops its neighbourhoods.
  if (parsed.filters.city && !parsed.filters.areas) next.areas = [];
  if (next.operation === 'buy') next.rentTerm = undefined;
  return next;
}
