import request from 'supertest';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import type { Express } from 'express';

pg.types.setTypeParser(pg.types.builtins.NUMERIC, (v) => Number(v));
pg.types.setTypeParser(pg.types.builtins.INT8, (v) => Number(v));

let pool: pg.Pool;
let app: Express;

beforeAll(() => {
  pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL });
  app = createApp(pool);
});
afterAll(() => pool.end());

const get = (url: string) => request(app).get(url);
const normOf = async (ids: string[]) =>
  (await pool.query('select id, price_eur_norm from listings where id = any($1)', [ids])).rows as {
    id: string;
    price_eur_norm: number | null;
  }[];

describe('health and reference data', () => {
  it('reports ok', async () => {
    const res = await get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('lists cities, areas and currencies, localised', async () => {
    const en = (await get('/api/config?locale=en')).body;
    const ru = (await get('/api/config?locale=ru')).body;
    expect(en.cities.map((c: { slug: string }) => c.slug)).toEqual(expect.arrayContaining(['lisbon', 'porto', 'cascais']));
    expect(en.areas.find((a: { slug: string }) => a.slug === 'alfama').name).toBe('Alfama');
    expect(ru.areas.find((a: { slug: string }) => a.slug === 'alfama').name).toBe('Алфама');
    expect(en.currencies.map((c: { code: string }) => c.code)).toEqual(['EUR', 'USD', 'GBP']);
  });

  it('serves listing photos and thumbnails', async () => {
    const full = await get('/media/photos/apt-living-01.jpg');
    const thumb = await get('/media/photos/thumbs/apt-living-01.jpg');
    expect(full.status).toBe(200);
    expect(thumb.headers['content-type']).toBe('image/jpeg');
    expect(Number(thumb.headers['content-length'])).toBeLessThan(Number(full.headers['content-length']));
  });

  it('answers unknown API routes with JSON 404', async () => {
    const res = await get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('not_found');
  });
});

describe('search', () => {
  it('pages through active listings and agrees with the total', async () => {
    const first = (await get('/api/listings/search?page_size=20')).body;
    expect(first.items).toHaveLength(20);
    const { rows } = await pool.query("select count(*)::int n from listings where status = 'active'");
    expect(first.total).toBe(rows[0].n);
    const second = (await get('/api/listings/search?page_size=20&page=2')).body;
    const ids = new Set([...first.items, ...second.items].map((i: { id: string }) => i.id));
    expect(ids.size).toBe(40);
  });

  it('shapes a card: thumbnail, localised place, price, no raw DB columns', async () => {
    const [item] = (await get('/api/listings/search?page_size=1&locale=ru')).body.items;
    expect(item.coverUrl).toMatch(/^\/media\/photos\/thumbs\/.+\.jpg$/);
    expect(item.location.city).toMatch(/[А-Яа-я]/);
    expect(item).not.toHaveProperty('price_amount');
    expect(item).toHaveProperty('daysListed');
  });

  it('filters by operation, property type and rent term', async () => {
    const res = (await get('/api/listings/search?operation=rent&property_type=house&rent_term=long_term&page_size=50')).body;
    expect(res.total).toBeGreaterThan(0);
    for (const i of res.items) {
      expect(i.operation).toBe('rent');
      expect(i.propertyType).toBe('house');
      expect(i.rentTerm).toBe('long_term');
    }
  });

  it('treats bedroom buckets as an OR, with 1 covering studios', async () => {
    const one = (await get('/api/listings/search?bedrooms=1&page_size=50&property_type=apartment')).body;
    expect(one.items.every((i: { bedrooms: number }) => i.bedrooms === 0 || i.bedrooms === 1)).toBe(true);
    expect(one.items.some((i: { bedrooms: number }) => i.bedrooms === 0)).toBe(true);

    const mixed = (await get('/api/listings/search?bedrooms=1,4%2B&page_size=50')).body;
    expect(mixed.items.length).toBeGreaterThan(0);
    for (const i of mixed.items) expect(i.bedrooms === 0 || i.bedrooms === 1 || i.bedrooms >= 4).toBe(true);
    expect(mixed.items.some((i: { bedrooms: number }) => i.bedrooms === 2 || i.bedrooms === 3)).toBe(false);
  });

  it('applies price bounds on the normalised price, in the currency asked', async () => {
    const eur = (await get('/api/listings/search?operation=rent&rent_term=long_term&min_price=1000&max_price=1500&page_size=50')).body;
    expect(eur.total).toBeGreaterThan(0);
    for (const n of await normOf(eur.items.map((i: { id: string }) => i.id))) {
      expect(n.price_eur_norm).toBeGreaterThanOrEqual(1000);
      expect(n.price_eur_norm).toBeLessThanOrEqual(1500);
    }
    // 1500 USD is about 1395 EUR, so the same ceiling in USD admits less.
    const usd = (await get('/api/listings/search?operation=rent&rent_term=long_term&min_price=1000&max_price=1500&currency=USD&page_size=50')).body;
    for (const n of await normOf(usd.items.map((i: { id: string }) => i.id))) {
      expect(n.price_eur_norm).toBeLessThanOrEqual(1500 * 0.93 + 0.01);
    }
    expect(usd.total).toBeLessThanOrEqual(eur.total + 5);
  });

  it('sorts by price in both directions', async () => {
    for (const [sort, dir] of [['price_asc', 1], ['price_desc', -1]] as const) {
      const res = (await get(`/api/listings/search?operation=buy&sort=${sort}&page_size=30`)).body;
      const norms = await normOf(res.items.map((i: { id: string }) => i.id));
      const byId = new Map(norms.map((n) => [n.id, n.price_eur_norm]));
      const values = res.items.map((i: { id: string }) => byId.get(i.id)).filter((v: number | null | undefined): v is number => v != null);
      expect(values.length).toBeGreaterThan(10);
      for (let k = 1; k < values.length; k++) expect(dir * (values[k] - values[k - 1])).toBeGreaterThanOrEqual(0);
    }
  });

  it('puts recently reduced listings first when sorted by reduction', async () => {
    const res = (await get('/api/listings/search?sort=reduced&page_size=10')).body;
    expect(res.items.length).toBe(10);
    expect(res.items.every((i: { priceDropPct: number | null }) => (i.priceDropPct ?? 0) > 0)).toBe(true);
  });

  it('finds listings by neighbourhood name in either language', async () => {
    const en = (await get('/api/listings/search?q=Alfama&page_size=50')).body;
    expect(en.total).toBeGreaterThan(0);
    expect(en.items.every((i: { location: { area: string } }) => i.location.area === 'Alfama')).toBe(true);
    const ru = (await get('/api/listings/search?q=Алфама&locale=ru&page_size=50')).body;
    expect(ru.total).toBe(en.total);
  });

  it('filters by city and neighbourhood slugs', async () => {
    const porto = (await get('/api/listings/search?city=porto&page_size=50')).body;
    expect(porto.items.every((i: { location: { city: string } }) => i.location.city === 'Porto')).toBe(true);
    const two = (await get('/api/listings/search?area=alfama,baixa&page_size=50')).body;
    expect(new Set(two.items.map((i: { location: { area: string } }) => i.location.area))).toEqual(new Set(['Alfama', 'Baixa']));
  });

  it('is safe against LIKE wildcards and SQL in free text', async () => {
    const wild = await get('/api/listings/search?q=%25');
    expect(wild.status).toBe(200);
    expect(wild.body.total).toBe(0);
    const inj = await get("/api/listings/search?q=' or 1=1 --");
    expect(inj.status).toBe(200);
    expect(inj.body.total).toBe(0);
  });

  it('fetches specific listings by id, ignoring other filters nothing else asks for', async () => {
    const { rows } = await pool.query("select id from listings where status = 'active' order by id limit 3");
    const ids = rows.map((r) => r.id as string);
    const res = (await get(`/api/listings/search?ids=${ids.join(',')}`)).body;
    expect(res.total).toBe(3);
    expect(res.items.map((i: { id: string }) => i.id).sort()).toEqual([...ids].sort());
    expect((await get('/api/listings/search?ids=not-a-uuid')).status).toBe(400);
  });

  it('rejects malformed parameters with a 400 and details', async () => {
    for (const bad of ['operation=lease', 'page=0', 'page_size=500', 'bedrooms=abc', 'min_price=-5', 'sort=random']) {
      const res = await get(`/api/listings/search?${bad}`);
      expect(res.status, bad).toBe(400);
      expect(res.body.error).toBe('invalid_request');
    }
  });

  it('treats blank form fields as unset', async () => {
    const res = await get('/api/listings/search?operation=&q=&bedrooms=&min_price=&sort=');
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThan(300);
  });
});

describe('listing detail', () => {
  async function anId(where = '') {
    const { rows } = await pool.query(`select id from listings l where status = 'active' ${where} order by id limit 1`);
    return rows[0].id as string;
  }

  it('returns the full detail with photos and contact kinds but no contact values', async () => {
    const id = await anId("and exists (select 1 from listing_contacts c where c.listing_id = l.id)");
    const res = await get(`/api/listings/${id}?locale=en`);
    expect(res.status).toBe(200);
    const d = res.body;
    expect(d.media.length).toBeGreaterThanOrEqual(2);
    expect(d.media[0].url).toMatch(/^\/media\/photos\//);
    expect(d.media[0].thumbUrl).toContain('/thumbs/');
    expect(d.contactKinds.length).toBeGreaterThan(0);
    expect(JSON.stringify(d)).not.toMatch(/@.*\.example|wa\.me|\+351/);
    expect(d.priceContext).toHaveProperty('daysListed');
  });

  it('localises the text and falls back to a 404 for unknown or malformed ids', async () => {
    const id = await anId();
    const ru = (await get(`/api/listings/${id}?locale=ru`)).body;
    expect(ru.title).toMatch(/[А-Яа-я]/);
    expect((await get('/api/listings/00000000-0000-4000-8000-000000000000')).status).toBe(404);
    expect((await get('/api/listings/not-a-uuid')).status).toBe(404);
  });

  it('hides listings that are no longer active', async () => {
    const { rows } = await pool.query("select id from listings where status <> 'active' limit 1");
    expect((await get(`/api/listings/${rows[0].id}`)).status).toBe(404);
  });

  it('converts the price into the other currencies as an approximation', async () => {
    const id = await anId("and currency = 'EUR' and price_amount is not null and operation = 'buy'");
    const d = (await get(`/api/listings/${id}`)).body;
    expect(d.convertedPrices.map((p: { currency: string }) => p.currency)).toEqual(['USD']);
    const usd = d.convertedPrices[0].amount;
    expect(Math.abs(usd - d.price.amount / 0.93)).toBeLessThan(600);
  });

  it('gives a fair-price verdict that matches the peer median, or none when peers are too few', async () => {
    const res = (await get('/api/listings/search?operation=buy&property_type=apartment&page_size=50')).body;
    let withVerdict = 0;
    for (const item of res.items as { id: string }[]) {
      const d = (await get(`/api/listings/${item.id}`)).body;
      const fp = d.priceContext.fairPrice;
      if (!fp) continue;
      withVerdict++;
      expect(['below', 'fair', 'above', 'high']).toContain(fp.verdict);
      expect(fp.sampleSize).toBeGreaterThanOrEqual(fp.basisLevel === 'area' ? 8 : 15);
      expect(Math.round((fp.thisEurPerSqm / fp.medianEurPerSqm - 1) * 100)).toBeCloseTo(fp.deltaPct, -1);
    }
    expect(withVerdict).toBeGreaterThan(5);
  });

  it('does not judge price-on-request or daily rentals', async () => {
    const onRequest = await anId('and price_amount is null');
    expect((await get(`/api/listings/${onRequest}`)).body.priceContext.fairPrice).toBeNull();
    const daily = await anId("and rent_term = 'daily'");
    expect((await get(`/api/listings/${daily}`)).body.priceContext.fairPrice).toBeNull();
  });

  it('reveals a contact on request and records the event', async () => {
    const id = await anId("and exists (select 1 from listing_contacts c where c.listing_id = l.id and c.kind = 'phone')");
    const before = (await pool.query('select count(*)::int n from contact_events where listing_id = $1', [id])).rows[0].n;
    const res = await request(app).post(`/api/listings/${id}/contacts/phone`);
    expect(res.status).toBe(200);
    expect(res.body.kind).toBe('phone');
    expect(res.body.value).toMatch(/^\+351/);
    const after = (await pool.query('select count(*)::int n from contact_events where listing_id = $1', [id])).rows[0].n;
    expect(after).toBe(before + 1);
    expect((await request(app).post(`/api/listings/${id}/contacts/fax`)).status).toBe(404);
  });

  it('returns a price history ending on the advertised price', async () => {
    const { rows } = await pool.query(
      `select l.id, l.price_amount from listings l join price_events e on e.listing_id = l.id
       where l.status = 'active' group by l.id having count(*) >= 2 limit 1`,
    );
    const hist = (await get(`/api/listings/${rows[0].id}/history`)).body;
    expect(hist.events[0].kind).toBe('first_seen');
    expect(hist.events.at(-1).amount).toBe(rows[0].price_amount);
  });
});

describe('map', () => {
  const lisbon = 'bbox=-9.3,38.65,-9.0,38.80';

  it('clusters when zoomed out and every listing is accounted for', async () => {
    const res = (await get(`/api/listings/map?${lisbon}&zoom=10`)).body;
    expect(res.groups.some((g: { kind: string }) => g.kind === 'cluster')).toBe(true);
    const counted = res.markers.length + res.groups.reduce((s: number, g: { count: number }) => s + g.count, 0);
    expect(counted).toBe(res.total);
    expect(res.total).toBeGreaterThan(100);
  });

  it('turns clusters into stacks and markers when zoomed in on one spot', async () => {
    const { rows } = await pool.query(
      `select lat, lng, count(*) n from listings where status = 'active' group by 1, 2 order by n desc limit 1`,
    );
    const { lat, lng, n } = rows[0];
    const res = (await get(`/api/listings/map?bbox=${lng - 0.0005},${lat - 0.0005},${lng + 0.0005},${lat + 0.0005}&zoom=18`)).body;
    expect(res.groups).toHaveLength(1);
    expect(res.groups[0].kind).toBe('stack');
    expect(res.groups[0].count).toBe(n);
    expect(res.groups[0].listingIds.length).toBeGreaterThan(1);
  });

  it('respects the same filters as search', async () => {
    const filtered = (await get(`/api/listings/map?${lisbon}&zoom=10&operation=rent&property_type=commercial`)).body;
    const search = (await get('/api/listings/search?operation=rent&property_type=commercial&city=lisbon&page_size=1')).body;
    expect(filtered.total).toBeGreaterThan(0);
    expect(filtered.total).toBeLessThanOrEqual(search.total + 5);
  });

  it('validates the bounding box', async () => {
    expect((await get('/api/listings/map?zoom=10')).status).toBe(400);
    expect((await get('/api/listings/map?bbox=1,2,3&zoom=10')).status).toBe(400);
  });
});
