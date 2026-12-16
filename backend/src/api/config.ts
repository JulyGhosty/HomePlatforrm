import { Router } from 'express';
import type { Pool } from 'pg';
import { CURRENCY_RATES } from '../seed/reference.js';
import { LOCALES } from './filters.js';
import { route } from './http.js';
import { z } from 'zod';

const localeSchema = z.object({ locale: z.preprocess((v) => (v === '' ? undefined : v), z.enum(LOCALES).default('en')) });

/** Reference data the UI needs to build filters, maps and the assistant. */
export function configRouter(pool: Pool): Router {
  const router = Router();

  router.get(
    '/',
    route(async (req, res) => {
      const { locale } = localeSchema.parse(req.query);
      const [cities, areas] = await Promise.all([
        pool.query(
          `select c.slug, c.name_en, c.name_ru, c.lat, c.lng,
                  (select count(*) from listings l join areas a on a.id = l.area_id
                   where a.city_id = c.id and l.status = 'active')::int as listings
           from cities c order by listings desc`,
        ),
        pool.query(
          `select a.slug, a.name_en, a.name_ru, a.lat, a.lng, c.slug as city_slug,
                  (select count(*) from listings l where l.area_id = a.id and l.status = 'active')::int as listings
           from areas a join cities c on c.id = a.city_id order by a.name_en`,
        ),
      ]);
      const name = (r: { name_en: string; name_ru: string }) => (locale === 'ru' ? r.name_ru : r.name_en);
      res.json({
        cities: cities.rows.map((c) => ({
          slug: c.slug,
          name: name(c),
          nameEn: c.name_en,
          nameRu: c.name_ru,
          lat: c.lat,
          lng: c.lng,
          listings: c.listings,
        })),
        areas: areas.rows.map((a) => ({
          slug: a.slug,
          citySlug: a.city_slug,
          name: name(a),
          nameEn: a.name_en,
          nameRu: a.name_ru,
          lat: a.lat,
          lng: a.lng,
          listings: a.listings,
        })),
        currencies: Object.entries(CURRENCY_RATES).map(([code, eurPerUnit]) => ({ code, eurPerUnit })),
      });
    }),
  );

  return router;
}
