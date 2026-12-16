import type { Pool, PoolClient } from 'pg';
import { AGENCIES, AREAS, CITIES, CURRENCY_RATES } from './reference.js';
import { generateCatalogue, type GenerateOptions } from './generate.js';

export interface SeedStats {
  listings: number;
  active: number;
  media: number;
  priceEvents: number;
}

async function insertReference(db: PoolClient): Promise<void> {
  for (const [currency, rate] of Object.entries(CURRENCY_RATES)) {
    await db.query('insert into currency_rates (currency, eur_per_unit) values ($1, $2)', [currency, rate]);
  }
  for (const c of CITIES) {
    await db.query('insert into cities (slug, name_en, name_ru, lat, lng) values ($1, $2, $3, $4, $5)', [
      c.slug, c.nameEn, c.nameRu, c.lat, c.lng,
    ]);
  }
  for (const a of AREAS) {
    await db.query(
      `insert into areas (city_id, slug, name_en, name_ru, lat, lng)
       values ((select id from cities where slug = $1), $2, $3, $4, $5, $6)`,
      [a.city, a.slug, a.nameEn, a.nameRu, a.lat, a.lng],
    );
  }
  for (const a of AGENCIES) {
    await db.query('insert into agencies (slug, name) values ($1, $2)', [a.slug, a.name]);
  }
}

/**
 * Replace the demo data: wipes every table the app owns, then loads the
 * reference data and a freshly generated catalogue. Safe to run repeatedly.
 */
export async function seed(pool: Pool, options: GenerateOptions = {}): Promise<SeedStats> {
  const catalogue = generateCatalogue(options);
  const db = await pool.connect();
  try {
    await db.query('begin');
    await db.query(
      `truncate price_events, contact_events, listing_contacts, listing_media, listing_texts,
                listings, agencies, areas, cities, currency_rates restart identity cascade`,
    );
    await insertReference(db);

    let media = 0;
    let events = 0;
    for (const l of catalogue) {
      await db.query(
        `insert into listings
           (id, agency_id, area_id, status, operation, property_type, rent_term, bedrooms, bathrooms,
            area_sqm, price_amount, currency, price_period, address, lat, lng, coord_source, features,
            listed_at, last_drop_pct, last_drop_at)
         values
           ($1, (select id from agencies where slug = $2), (select id from areas where slug = $3),
            $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)`,
        [
          l.id, l.agencySlug, l.areaSlug, l.status, l.operation, l.propertyType, l.rentTerm, l.bedrooms,
          l.bathrooms, l.areaSqm, l.priceAmount, l.currency, l.pricePeriod, l.address, l.lat, l.lng,
          l.coordSource, l.features, l.listedAt, l.lastDropPct, l.lastDropAt,
        ],
      );
      for (const locale of ['en', 'ru'] as const) {
        await db.query(
          'insert into listing_texts (listing_id, locale, title, description) values ($1, $2, $3, $4)',
          [l.id, locale, l.texts[locale].title, l.texts[locale].description],
        );
      }
      for (const [order, url] of l.media.entries()) {
        await db.query('insert into listing_media (listing_id, url, sort_order) values ($1, $2, $3)', [l.id, url, order]);
        media++;
      }
      for (const c of l.contacts) {
        await db.query('insert into listing_contacts (listing_id, kind, value) values ($1, $2, $3)', [l.id, c.kind, c.value]);
      }
      for (const e of l.events) {
        await db.query(
          `insert into price_events (listing_id, kind, observed_at, amount, currency, period, price_eur_norm)
           values ($1, $2, $3, $4, $5, $6, $7)`,
          [l.id, e.kind, e.observedAt, e.amount, e.currency, e.period, e.priceEurNorm],
        );
        events++;
      }
    }
    await db.query('commit');
    return {
      listings: catalogue.length,
      active: catalogue.filter((l) => l.status === 'active').length,
      media,
      priceEvents: events,
    };
  } catch (err) {
    await db.query('rollback');
    throw err;
  } finally {
    db.release();
  }
}
