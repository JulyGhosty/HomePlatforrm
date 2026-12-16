import { Router } from 'express';
import type { Pool } from 'pg';
import { buildWhere, Params, searchSchema, type Sort } from './filters.js';
import { locationConfidence, thumbUrl, type ListingCardDto } from './dto.js';
import { route } from './http.js';

const ORDER: Record<Sort, string> = {
  // Fuller listings first (price, floor area and a real pin), then newest.
  relevance: `((l.price_amount is not null)::int + (l.area_sqm is not null)::int
               + (l.coord_source = 'exact')::int) desc, l.listed_at desc, l.id`,
  newest: 'l.listed_at desc, l.id',
  price_asc: 'l.price_eur_norm asc nulls last, l.id',
  price_desc: 'l.price_eur_norm desc nulls last, l.id',
  // Active cuts first, the biggest recent one on top.
  reduced: `(l.last_drop_at > now() - interval '30 days') desc nulls last, l.last_drop_at desc nulls last,
            l.listed_at desc, l.id`,
};

export const CARD_COLUMNS = `
  l.id,
  coalesce(tl.title, te.title) as title,
  l.operation, l.rent_term, l.property_type, l.bedrooms, l.bathrooms, l.area_sqm,
  l.price_amount, l.currency, l.price_period,
  l.address, l.lat, l.lng, l.coord_source,
  case when $1 = 'ru' then a.name_ru else a.name_en end as area_name,
  case when $1 = 'ru' then c.name_ru else c.name_en end as city_name,
  ag.id as agency_id, ag.name as agency_name, ag.slug as agency_slug,
  (select url from listing_media m where m.listing_id = l.id order by m.sort_order limit 1) as cover_url,
  (select count(*) from listing_media m where m.listing_id = l.id)::int as photo_count,
  (select count(*) from listings x where x.status = 'active' and x.lat = l.lat and x.lng = l.lng)::int as pin_shared_by,
  greatest(0, floor(extract(epoch from (now() - l.listed_at)) / 86400))::int as days_listed,
  case when l.last_drop_at > now() - interval '30 days' then l.last_drop_pct end as drop_pct`;

export const CARD_JOINS = `
  from listings l
  join areas a on a.id = l.area_id
  join cities c on c.id = a.city_id
  left join agencies ag on ag.id = l.agency_id
  left join listing_texts tl on tl.listing_id = l.id and tl.locale = $1
  left join listing_texts te on te.listing_id = l.id and te.locale = 'en'`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function cardFromRow(r: any): ListingCardDto {
  return {
    id: r.id,
    title: r.title,
    operation: r.operation,
    rentTerm: r.rent_term,
    propertyType: r.property_type,
    bedrooms: r.bedrooms,
    bathrooms: r.bathrooms,
    areaSqm: r.area_sqm,
    photoCount: r.photo_count,
    price: r.price_amount === null ? null : { amount: r.price_amount, currency: r.currency, period: r.price_period },
    location: {
      city: r.city_name,
      area: r.area_name,
      address: r.address,
      lat: r.lat,
      lng: r.lng,
      confidence: locationConfidence(r.coord_source, r.pin_shared_by, !!r.address?.trim()),
    },
    coverUrl: r.cover_url ? thumbUrl(r.cover_url) : null,
    agency: r.agency_id ? { id: r.agency_id, name: r.agency_name, slug: r.agency_slug } : null,
    daysListed: r.days_listed,
    priceDropPct: r.drop_pct,
  };
}

export function searchRouter(pool: Pool): Router {
  const router = Router();

  router.get(
    '/',
    route(async (req, res) => {
      const q = searchSchema.parse(req.query);
      const p = new Params();
      p.add(q.locale); // $1, used by the card columns
      const where = buildWhere(q, p);

      const countSql = `select count(*)::int as n
        from listings l join areas a on a.id = l.area_id join cities c on c.id = a.city_id
        where $1::text is not null and ${where}`;
      const limit = p.add(q.page_size);
      const offset = p.add((q.page - 1) * q.page_size);
      const listSql = `select ${CARD_COLUMNS} ${CARD_JOINS}
        where ${where}
        order by ${ORDER[q.sort]}
        limit ${limit} offset ${offset}`;

      const countParams = p.values.slice(0, p.values.length - 2);
      const [{ rows: list }, { rows: total }] = await Promise.all([
        pool.query(listSql, p.values),
        pool.query(countSql, countParams),
      ]);
      res.json({
        items: list.map(cardFromRow),
        page: q.page,
        pageSize: q.page_size,
        total: total[0]?.n ?? 0,
      });
    }),
  );

  return router;
}
