import { Rng } from './rng.js';
import {
  AGENCIES,
  AREAS,
  CITIES,
  CITY_LEVEL,
  CURRENCY_RATES,
  STREETS,
  type AreaSeed,
  type Currency,
} from './reference.js';
import { PHOTOS, photoUrl } from './photos.js';
import { FEATURES, buildTexts, type CommercialKind, type Operation, type PropertyType } from './text.js';

export type RentTerm = 'long_term' | 'short_term' | 'daily';
export type PricePeriod = 'month' | 'day' | 'total';
export type CoordSource = 'exact' | 'area' | 'city';
export type ListingStatus = 'active' | 'inactive' | 'rented' | 'sold';

export interface PriceEventSeed {
  kind: 'first_seen' | 'price_change' | 'relisted';
  observedAt: Date;
  amount: number;
  currency: Currency;
  period: PricePeriod;
  priceEurNorm: number;
}

export interface GeneratedListing {
  id: string;
  agencySlug: string | null;
  areaSlug: string;
  status: ListingStatus;
  operation: Operation;
  propertyType: PropertyType;
  rentTerm: RentTerm | null;
  bedrooms: number | null;
  bathrooms: number | null;
  areaSqm: number | null;
  priceAmount: number | null;
  currency: Currency;
  pricePeriod: PricePeriod;
  address: string | null;
  lat: number;
  lng: number;
  coordSource: CoordSource;
  features: string[];
  /** Start of the current listing period; a relisting resets it. */
  listedAt: Date;
  lastDropPct: number | null;
  lastDropAt: Date | null;
  texts: { en: { title: string; description: string }; ru: { title: string; description: string } };
  media: string[];
  contacts: { kind: 'phone' | 'email' | 'whatsapp' | 'website'; value: string }[];
  events: PriceEventSeed[];
}

export interface GenerateOptions {
  seed?: number;
  count?: number;
  now?: Date;
}

const DAY_MS = 24 * 3600 * 1000;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** EUR/month (rent) or EUR total (sale) per m², before location and size adjustments. */
const RENT_PER_SQM = { apartment: 17.5, house: 13, office: 15, shop: 22, restaurant: 20, warehouse: 6.5 } as const;
const SALE_PER_SQM = { apartment: 4300, house: 3100, office: 3000, shop: 3800, restaurant: 3300, warehouse: 1100 } as const;

const roundTo = (v: number, step: number) => Math.max(step, Math.round(v / step) * step);

/** Round an advertised amount to the granularity people actually quote. */
function niceAmount(value: number, period: PricePeriod): number {
  if (period === 'day') return roundTo(value, 5);
  if (period === 'month') return value < 1500 ? roundTo(value, 10) : roundTo(value, 50);
  return value < 500_000 ? roundTo(value, 5_000) : roundTo(value, 10_000);
}

export const normaliseEur = (amount: number, currency: Currency, period: PricePeriod): number =>
  Math.round(amount * CURRENCY_RATES[currency] * (period === 'day' ? 30 : 1) * 100) / 100;

function pickPhotos(rng: Rng, type: PropertyType, kind: CommercialKind | undefined, beds: number): string[] {
  const take = (pool: readonly string[], n: number) => rng.shuffle(pool).slice(0, n);
  let files: string[] = [];
  if (type === 'apartment') {
    const coverPool = rng.weighted<readonly string[]>([
      [PHOTOS.aptLiving, 70],
      [PHOTOS.aptExterior, 20],
      [PHOTOS.kitchen, 10],
    ]);
    const cover = rng.pick(coverPool);
    const rest = [
      ...take(PHOTOS.aptLiving, 3),
      ...take(PHOTOS.kitchen, 1),
      ...take(PHOTOS.bathroom, 1),
      ...(beds >= 1 ? take(PHOTOS.aptBedroom, rng.int(1, 2)) : []),
      ...take(PHOTOS.aptExterior, 1),
    ].filter((f) => f !== cover);
    files = [cover, ...rng.shuffle([...new Set(rest)]).slice(0, rng.int(3, 7))];
  } else if (type === 'house') {
    const cover = rng.pick(PHOTOS.houseExterior);
    const rest = [
      ...take(PHOTOS.houseExterior, 2),
      ...take(PHOTOS.houseInterior, 2),
      ...take(PHOTOS.kitchen, 1),
      ...take(PHOTOS.aptBedroom, 1),
      ...take(PHOTOS.bathroom, 1),
    ].filter((f) => f !== cover);
    files = [cover, ...rng.shuffle([...new Set(rest)]).slice(0, rng.int(4, 7))];
  } else if (kind === 'shop') {
    files = take(PHOTOS.retail, rng.int(2, 4));
  } else if (kind === 'restaurant') {
    files = [...take(PHOTOS.food, rng.int(2, 3)), ...take(PHOTOS.kitchen, 1)];
  } else if (kind === 'warehouse') {
    files = take(PHOTOS.warehouse, 2);
  } else {
    files = [...take(PHOTOS.office, rng.int(2, 3)), ...(rng.chance(0.5) ? take(PHOTOS.aptExterior, 1) : [])];
  }
  return [...new Set(files)].map(photoUrl);
}

/** Pick a feature set plausible for the property. */
function pickFeatures(rng: Rng, type: PropertyType, kind: CommercialKind | undefined): string[] {
  const pool = FEATURES[type];
  const chosen = new Set<string>(rng.shuffle(pool).slice(0, rng.int(2, 5)));
  if (type === 'commercial') {
    if (kind === 'shop') ['shop_window', 'street_front'].forEach((f) => chosen.add(f));
    if (kind === 'restaurant') ['kitchen_equipped', 'street_front'].forEach((f) => chosen.add(f));
    if (kind === 'warehouse') {
      chosen.add('loading_dock');
      chosen.delete('shop_window');
      chosen.delete('elevator');
    }
    if (kind === 'office') {
      chosen.delete('loading_dock');
      chosen.delete('kitchen_equipped');
    }
  }
  return [...chosen];
}

interface Timeline {
  events: PriceEventSeed[];
  listedAt: Date;
  lastDropPct: number | null;
  lastDropAt: Date | null;
}

/**
 * Build a price history that ends at `finalAmount`: an initial price, then zero
 * or more cuts/rises, optionally a relisting. Walks backwards from the present
 * so the last event always matches the advertised price.
 */
function buildTimeline(
  rng: Rng,
  now: Date,
  finalAmount: number | null,
  currency: Currency,
  period: PricePeriod,
): Timeline {
  const ageDays = rng.weighted<[number, number]>([
    [[0, 7], 30],
    [[8, 30], 35],
    [[31, 90], 25],
    [[91, 180], 10],
  ]);
  const age = rng.int(ageDays[0], ageDays[1]);
  const firstSeen = new Date(now.getTime() - age * DAY_MS - rng.int(0, 20) * 3600_000);

  if (finalAmount === null) {
    // Price on request: nothing to plot.
    return { events: [], listedAt: firstSeen, lastDropPct: null, lastDropAt: null };
  }

  // Changes in chronological order, each a multiplier applied to the price.
  const changes: { at: Date; factor: number }[] = [];
  if (age >= 4 && rng.chance(0.3)) {
    const pct = rng.int(3, 12);
    changes.push({ at: new Date(now.getTime() - rng.int(1, age - 1) * DAY_MS), factor: 1 - pct / 100 });
    if (age >= 20 && rng.chance(0.25)) {
      const earlier = new Date(firstSeen.getTime() + rng.int(1, Math.max(1, Math.floor((age - 1) / 2))) * DAY_MS);
      changes.push({ at: earlier, factor: 1 - rng.int(2, 8) / 100 });
    }
  } else if (age >= 10 && rng.chance(0.06)) {
    changes.push({ at: new Date(now.getTime() - rng.int(1, age - 1) * DAY_MS), factor: 1 + rng.int(2, 6) / 100 });
  }
  changes.sort((a, b) => a.at.getTime() - b.at.getTime());

  // Undo the changes from the newest backwards to find each earlier price.
  const prices: number[] = new Array(changes.length + 1);
  prices[changes.length] = finalAmount;
  for (let i = changes.length - 1; i >= 0; i--) {
    prices[i] = niceAmount((prices[i + 1] as number) / (changes[i] as { factor: number }).factor, period);
  }

  const mk = (kind: PriceEventSeed['kind'], at: Date, amount: number): PriceEventSeed => ({
    kind,
    observedAt: at,
    amount,
    currency,
    period,
    priceEurNorm: normaliseEur(amount, currency, period),
  });

  const events: PriceEventSeed[] = [mk('first_seen', firstSeen, prices[0] as number)];
  changes.forEach((c, i) => {
    if (prices[i + 1] !== prices[i]) events.push(mk('price_change', c.at, prices[i + 1] as number));
  });

  let listedAt = firstSeen;
  if (age >= 14 && rng.chance(0.07)) {
    // Taken off the market for a while, then relisted at the same price.
    const relistAt = new Date(now.getTime() - rng.int(1, Math.floor(age / 2)) * DAY_MS);
    const latestChange = events.filter((e) => e.kind === 'price_change').at(-1);
    if (!latestChange || latestChange.observedAt < relistAt) {
      events.push(mk('relisted', relistAt, finalAmount));
      listedAt = relistAt;
    }
  }
  events.sort((a, b) => a.observedAt.getTime() - b.observedAt.getTime());

  // "Recently reduced": the latest price change, if it was a cut within 30 days.
  let lastDropPct: number | null = null;
  let lastDropAt: Date | null = null;
  const changeEvents = events.filter((e) => e.kind === 'price_change');
  const lastChange = changeEvents.at(-1);
  if (lastChange && now.getTime() - lastChange.observedAt.getTime() <= 30 * DAY_MS) {
    const idx = events.indexOf(lastChange);
    const before = (events[idx - 1] as PriceEventSeed).priceEurNorm;
    const pct = Math.round((1 - lastChange.priceEurNorm / before) * 100);
    if (pct > 0) {
      lastDropPct = pct;
      lastDropAt = lastChange.observedAt;
    }
  }
  return { events, listedAt, lastDropPct, lastDropAt };
}

/** Generate the demo catalogue. Pure and deterministic for a given seed and `now`. */
export function generateCatalogue(options: GenerateOptions = {}): GeneratedListing[] {
  const { seed = 20260101, count = 420, now = new Date() } = options;
  const rng = new Rng(seed);
  const cityBySlug = new Map(CITIES.map((c) => [c.slug, c]));
  const areaWeights = AREAS.map((a) => [a, a.weight] as const);

  // A few buildings/complexes whose listings legitimately share one exact pin.
  const complexes = new Map<string, { lat: number; lng: number; street: string; number: number }[]>();
  const complexFor = (area: AreaSeed) => {
    let list = complexes.get(area.slug);
    if (!list) {
      list = Array.from({ length: 2 }, () => ({
        lat: area.lat + rng.gauss(0, 0.0035),
        lng: area.lng + rng.gauss(0, 0.0045),
        street: rng.pick(STREETS[area.city] ?? []),
        number: rng.int(2, 120),
      }));
      complexes.set(area.slug, list);
    }
    return rng.pick(list);
  };

  const listings: GeneratedListing[] = [];
  for (let i = 0; i < count; i++) {
    const area = rng.weighted(areaWeights);
    const city = cityBySlug.get(area.city)!;
    const operation: Operation = rng.weighted<Operation>([['rent', 55], ['buy', 45]]);
    const propertyType = rng.weighted<PropertyType>([['apartment', 62], ['house', 20], ['commercial', 18]]);
    const commercialKind: CommercialKind | undefined =
      propertyType === 'commercial'
        ? rng.weighted<CommercialKind>([['office', 38], ['shop', 30], ['restaurant', 14], ['warehouse', 18]])
        : undefined;

    let rentTerm: RentTerm | null = null;
    if (operation === 'rent') {
      rentTerm =
        propertyType === 'commercial'
          ? rng.weighted<RentTerm>([['long_term', 80], ['short_term', 20]])
          : rng.weighted<RentTerm>([['long_term', 68], ['short_term', 17], ['daily', 15]]);
    }

    // ---- size
    let bedrooms: number | null = null;
    let bathrooms: number | null = null;
    let sqm: number;
    if (propertyType === 'apartment') {
      bedrooms = rng.weighted([[0, 12], [1, 30], [2, 32], [3, 18], [4, 8]] as const);
      sqm = bedrooms === 0 ? rng.float(24, 42) : 32 + bedrooms * 22 + rng.gauss(0, 8);
      bathrooms = bedrooms <= 1 ? 1 : bedrooms === 2 ? rng.int(1, 2) : rng.int(2, 3);
    } else if (propertyType === 'house') {
      bedrooms = rng.weighted([[2, 15], [3, 35], [4, 30], [5, 14], [6, 6]] as const);
      sqm = 85 + bedrooms * 38 + rng.gauss(0, 25);
      bathrooms = clamp(Math.round(bedrooms * 0.7 + rng.float(-0.5, 0.8)), 1, 6);
    } else {
      const sizes = { office: [35, 300], shop: [25, 220], restaurant: [60, 300], warehouse: [200, 1500] } as const;
      const [lo, hi] = sizes[commercialKind!];
      sqm = lo + (hi - lo) * rng.next() ** 1.6;
      bathrooms = commercialKind === 'warehouse' ? rng.int(1, 2) : rng.int(1, 3);
    }
    sqm = Math.round(Math.max(sqm, 22) * 2) / 2;
    // A few feeds omit the floor area altogether.
    const areaSqm: number | null = propertyType === 'apartment' && rng.chance(0.06) ? null : sqm;

    // ---- price
    const kindKey = propertyType === 'commercial' ? commercialKind! : propertyType;
    const locationFactor = (CITY_LEVEL[area.city] ?? 1) * area.level;
    const sizeFactor = propertyType === 'apartment' ? clamp((60 / sqm) ** 0.15, 0.85, 1.25) : 1;
    const noise = Math.exp(rng.gauss(0, 0.12));
    const perSqm = operation === 'rent' ? RENT_PER_SQM[kindKey] : SALE_PER_SQM[kindKey];
    let baseNorm = sqm * perSqm * locationFactor * sizeFactor * noise;

    const currency: Currency = rng.weighted<Currency>([['EUR', 82], ['USD', 12], ['GBP', 6]]);
    const rate = CURRENCY_RATES[currency];
    const pricePeriod: PricePeriod = operation === 'buy' ? 'total' : rentTerm === 'daily' ? 'day' : 'month';
    if (rentTerm === 'short_term') baseNorm *= 1.2;
    if (rentTerm === 'daily') baseNorm *= 1.5; // normalised ×30 later, so this is a premium over a monthly let
    const advertised = pricePeriod === 'day' ? baseNorm / 30 / rate : baseNorm / rate;
    const onRequest = (propertyType !== 'apartment' || operation === 'buy') && rng.chance(0.05);
    const priceAmount = onRequest ? null : niceAmount(advertised, pricePeriod);

    // ---- place
    let coordSource: CoordSource = rng.weighted<CoordSource>([['exact', 66], ['area', 24], ['city', 10]]);
    let lat: number;
    let lng: number;
    let address: string | null = null;
    const streets = STREETS[area.city] ?? [];
    const unit = () =>
      propertyType === 'apartment' ? `, ${rng.int(1, 8)}º ${rng.pick(['Esq.', 'Dto.'])}` : '';
    if (coordSource === 'exact') {
      if (rng.chance(0.08)) {
        const c = complexFor(area);
        lat = c.lat;
        lng = c.lng;
        address = rng.chance(0.92) ? `${c.street} ${c.number}${unit()}` : null;
      } else {
        lat = area.lat + rng.gauss(0, 0.0045);
        lng = area.lng + rng.gauss(0, 0.0058);
        address = rng.chance(0.92) ? `${rng.pick(streets)} ${rng.int(1, 180)}${unit()}` : null;
      }
    } else if (coordSource === 'area') {
      lat = area.lat;
      lng = area.lng;
      address = rng.chance(0.4) ? `${rng.pick(streets)}` : null;
    } else {
      lat = city.lat;
      lng = city.lng;
    }
    lat = Math.round(lat * 1e6) / 1e6;
    lng = Math.round(lng * 1e6) / 1e6;

    // ---- text, photos, contacts
    const features = pickFeatures(rng, propertyType, commercialKind);
    const texts = buildTexts(rng, {
      propertyType,
      commercialKind,
      operation,
      bedrooms,
      areaSqm: sqm,
      areaNameEn: area.nameEn,
      areaNameRu: area.nameRu,
      cityNameEn: city.nameEn,
      cityNameRu: city.nameRu,
      features,
    });
    const media = pickPhotos(rng, propertyType, commercialKind, bedrooms ?? 0);

    const id = rng.uuid();
    const preferred =
      propertyType === 'commercial' && rng.chance(0.6)
        ? 'lumen-spaces'
        : area.city === 'porto' && rng.chance(0.5)
          ? 'oporto-living'
          : area.city === 'cascais' && rng.chance(0.5)
            ? 'costa-prime'
            : null;
    const agencySlug = rng.chance(0.2) ? null : (preferred ?? rng.pick(AGENCIES).slug);
    const agencyIdx = agencySlug ? AGENCIES.findIndex((a) => a.slug === agencySlug) : -1;
    const shortId = id.slice(0, 8);
    const contacts: GeneratedListing['contacts'] = [];
    if (agencySlug) {
      contacts.push({ kind: 'phone', value: `+351 21 000 ${String(10 + agencyIdx).padStart(4, '0')}` });
      contacts.push({ kind: 'email', value: `${operation === 'rent' ? 'lettings' : 'sales'}@${agencySlug}.example` });
      if (rng.chance(0.8)) contacts.push({ kind: 'whatsapp', value: `https://wa.me/351210000${String(10 + agencyIdx).padStart(2, '0')}` });
      contacts.push({ kind: 'website', value: `https://${agencySlug}.example/listings/${shortId}` });
    } else {
      const n = 1000 + (i * 37) % 9000;
      contacts.push({ kind: 'phone', value: `+351 91 000 ${n}` });
      contacts.push({ kind: 'email', value: `owner.${shortId}@mail.example` });
      if (rng.chance(0.5)) contacts.push({ kind: 'whatsapp', value: `https://wa.me/35191000${n}` });
    }

    // ---- history & status
    const timeline = buildTimeline(rng, now, priceAmount, currency, pricePeriod);
    const status: ListingStatus = rng.chance(0.92)
      ? 'active'
      : rng.pick<ListingStatus>(['inactive', operation === 'rent' ? 'rented' : 'sold']);

    listings.push({
      id,
      agencySlug,
      areaSlug: area.slug,
      status,
      operation,
      propertyType,
      rentTerm,
      bedrooms,
      bathrooms,
      areaSqm,
      priceAmount,
      currency,
      pricePeriod,
      address,
      lat,
      lng,
      coordSource,
      features,
      listedAt: timeline.listedAt,
      lastDropPct: timeline.lastDropPct,
      lastDropAt: timeline.lastDropAt,
      texts,
      media,
      contacts,
      events: timeline.events,
    });
  }
  return listings;
}
