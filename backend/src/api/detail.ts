import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';
import { CURRENCY_RATES, type Currency } from '../seed/reference.js';
import { locationConfidence, thumbUrl, type PriceDto } from './dto.js';
import { LOCALES } from './filters.js';
import { HttpError, route } from './http.js';
import { fairPrice } from './pricing.js';

const idSchema = z.string().uuid();
const localeSchema = z.object({ locale: z.preprocess((v) => (v === '' ? undefined : v), z.enum(LOCALES).default('en')) });
const CONTACT_KINDS = ['phone', 'email', 'whatsapp', 'website'] as const;

/** Show a price in the other currencies too, as an approximation. */
function convertedPrices(price: PriceDto): PriceDto[] {
  const eur = price.amount * CURRENCY_RATES[price.currency as Currency];
  return (['EUR', 'USD'] as const)
    .filter((c) => c !== price.currency)
    .map((c) => {
      const raw = eur / CURRENCY_RATES[c];
      const step = price.period === 'total' ? 1000 : price.period === 'day' ? 5 : 10;
      return { amount: Math.round(raw / step) * step, currency: c, period: price.period };
    });
}

export function detailRouter(pool: Pool): Router {
  const router = Router();

  router.get(
    '/:id',
    route(async (req, res) => {
      const id = idSchema.safeParse(req.params.id);
      if (!id.success) throw new HttpError(404, 'not_found');
      const { locale } = localeSchema.parse(req.query);

      const { rows } = await pool.query(
        `select l.*, a.city_id, a.slug as area_slug,
                case when $2 = 'ru' then a.name_ru else a.name_en end as area_name,
                case when $2 = 'ru' then c.name_ru else c.name_en end as city_name,
                c.slug as city_slug,
                ag.id as agency_id, ag.name as agency_name, ag.slug as agency_slug,
                coalesce(tl.title, te.title) as title,
                coalesce(tl.description, te.description) as description,
                (select count(*) from listings x where x.status = 'active' and x.lat = l.lat and x.lng = l.lng)::int as pin_shared_by,
                greatest(0, floor(extract(epoch from (now() - l.listed_at)) / 86400))::int as days_listed
         from listings l
         join areas a on a.id = l.area_id
         join cities c on c.id = a.city_id
         left join agencies ag on ag.id = l.agency_id
         left join listing_texts tl on tl.listing_id = l.id and tl.locale = $2
         left join listing_texts te on te.listing_id = l.id and te.locale = 'en'
         where l.id = $1 and l.status = 'active'`,
        [id.data, locale],
      );
      const r = rows[0];
      if (!r) throw new HttpError(404, 'not_found');

      const [media, contacts, fair] = await Promise.all([
        pool.query<{ url: string; sort_order: number }>(
          'select url, sort_order from listing_media where listing_id = $1 order by sort_order',
          [r.id],
        ),
        pool.query<{ kind: string }>('select kind from listing_contacts where listing_id = $1', [r.id]),
        fairPrice(pool, {
          id: r.id,
          operation: r.operation,
          propertyType: r.property_type,
          rentTerm: r.rent_term,
          areaId: r.area_id,
          cityId: r.city_id,
          areaSqm: r.area_sqm,
          priceEurNorm: r.price_eur_norm,
        }),
      ]);

      const price: PriceDto | null =
        r.price_amount === null ? null : { amount: r.price_amount, currency: r.currency, period: r.price_period };
      const confidence = locationConfidence(r.coord_source, r.pin_shared_by, !!r.address?.trim());

      res.json({
        id: r.id,
        title: r.title,
        description: r.description,
        operation: r.operation,
        rentTerm: r.rent_term,
        propertyType: r.property_type,
        bedrooms: r.bedrooms,
        bathrooms: r.bathrooms,
        areaSqm: r.area_sqm,
        features: r.features,
        price,
        convertedPrices: price ? convertedPrices(price) : [],
        location: {
          city: r.city_name,
          citySlug: r.city_slug,
          area: r.area_name,
          areaSlug: r.area_slug,
          address: r.address,
          lat: r.lat,
          lng: r.lng,
          confidence,
        },
        media: media.rows.map((m) => ({ url: m.url, thumbUrl: thumbUrl(m.url), sortOrder: m.sort_order })),
        agency: r.agency_id ? { id: r.agency_id, name: r.agency_name, slug: r.agency_slug } : null,
        contactKinds: contacts.rows.map((c) => c.kind),
        priceContext: {
          daysListed: r.days_listed,
          priceDropPct: r.last_drop_at && Date.now() - new Date(r.last_drop_at).getTime() < 30 * 86_400_000 ? r.last_drop_pct : null,
          fairPrice: fair,
        },
      });
    }),
  );

  router.get(
    '/:id/history',
    route(async (req, res) => {
      const id = idSchema.safeParse(req.params.id);
      if (!id.success) throw new HttpError(404, 'not_found');
      const { rows } = await pool.query(
        `select kind, observed_at, amount, currency, period, price_eur_norm
         from price_events e
         where listing_id = $1 and exists (select 1 from listings l where l.id = e.listing_id and l.status = 'active')
         order by observed_at`,
        [id.data],
      );
      res.json({
        events: rows.map((e) => ({
          kind: e.kind,
          observedAt: e.observed_at,
          amount: e.amount,
          currency: e.currency,
          period: e.period,
          priceEurNorm: e.price_eur_norm,
        })),
      });
    }),
  );

  // Contact details are only handed out on request, and every request is recorded.
  router.post(
    '/:id/contacts/:kind',
    route(async (req, res) => {
      const id = idSchema.safeParse(req.params.id);
      const kind = z.enum(CONTACT_KINDS).safeParse(req.params.kind);
      if (!id.success || !kind.success) throw new HttpError(404, 'not_found');
      const { rows } = await pool.query<{ value: string }>(
        `select c.value from listing_contacts c join listings l on l.id = c.listing_id
         where c.listing_id = $1 and c.kind = $2 and l.status = 'active'`,
        [id.data, kind.data],
      );
      const contact = rows[0];
      if (!contact) throw new HttpError(404, 'not_found');
      await pool.query('insert into contact_events (listing_id, kind) values ($1, $2)', [id.data, kind.data]);
      res.json({ kind: kind.data, value: contact.value });
    }),
  );

  return router;
}
