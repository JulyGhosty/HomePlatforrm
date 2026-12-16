import { Router } from 'express';
import type { Pool } from 'pg';
import { buildWhere, mapSchema, Params } from './filters.js';
import { route } from './http.js';
import type { PriceDto } from './dto.js';

export interface MapMarkerDto {
  listingId: string;
  lat: number;
  lng: number;
  propertyType: string;
  price: PriceDto | null;
  /** True when the pin is the property's own position rather than an area or city centre. */
  precise: boolean;
}

/** Several listings drawn as one bubble: a cluster (zoom in to split it) or a stack (identical pins). */
export interface MapGroupDto {
  kind: 'cluster' | 'stack';
  lat: number;
  lng: number;
  count: number;
  minPriceEur: number | null;
  /** [minLng, minLat, maxLng, maxLat] of the members, to zoom into a cluster. */
  bounds: [number, number, number, number];
  /** Present for stacks: the members, so the UI can list them. */
  listingIds?: string[];
}

interface Row {
  id: string;
  lat: number;
  lng: number;
  property_type: string;
  coord_source: string;
  address: string | null;
  price_amount: number | null;
  currency: string;
  price_period: 'month' | 'day' | 'total';
  price_eur_norm: number | null;
  pin_shared_by: number;
}

const MAX_ROWS = 3000;
const CELL_PIXELS = 76;
/** From this zoom on, listings that share a pin stay a stack instead of merging with neighbours. */
const STACK_ZOOM = 16;

/**
 * Group listings into grid cells about CELL_PIXELS wide at the given zoom.
 * A cell with one listing is a marker; with several it is a cluster, or a
 * stack when every member sits on the very same point (nothing to zoom into).
 */
export function groupForMap(rows: Row[], zoom: number): { markers: MapMarkerDto[]; groups: MapGroupDto[] } {
  const cellDeg = (360 / 2 ** zoom) * (CELL_PIXELS / 256);
  const cells = new Map<string, Row[]>();
  for (const r of rows) {
    const key = `${Math.floor(r.lat / cellDeg)}:${Math.floor(r.lng / cellDeg)}`;
    const list = cells.get(key);
    if (list) list.push(r);
    else cells.set(key, [r]);
  }

  const markers: MapMarkerDto[] = [];
  const groups: MapGroupDto[] = [];
  for (const members of cells.values()) {
    if (members.length === 1) {
      const r = members[0] as Row;
      markers.push({
        listingId: r.id,
        lat: r.lat,
        lng: r.lng,
        propertyType: r.property_type,
        price: r.price_amount === null ? null : { amount: r.price_amount, currency: r.currency, period: r.price_period },
        precise: r.coord_source === 'exact' && r.pin_shared_by <= 2 && !!r.address?.trim(),
      });
      continue;
    }
    const lats = members.map((m) => m.lat);
    const lngs = members.map((m) => m.lng);
    const samePoint = lats.every((v) => v === lats[0]) && lngs.every((v) => v === lngs[0]);
    const prices = members.map((m) => m.price_eur_norm).filter((v): v is number => v !== null);
    groups.push({
      kind: samePoint || zoom >= STACK_ZOOM ? 'stack' : 'cluster',
      lat: lats.reduce((a, b) => a + b, 0) / lats.length,
      lng: lngs.reduce((a, b) => a + b, 0) / lngs.length,
      count: members.length,
      minPriceEur: prices.length ? Math.min(...prices) : null,
      bounds: [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)],
      ...(samePoint || zoom >= STACK_ZOOM ? { listingIds: members.slice(0, 40).map((m) => m.id) } : {}),
    });
  }
  return { markers, groups };
}

export function mapRouter(pool: Pool): Router {
  const router = Router();

  router.get(
    '/',
    route(async (req, res) => {
      const q = mapSchema.parse(req.query);
      const [minLng, minLat, maxLng, maxLat] = q.bbox;
      const p = new Params();
      const where = buildWhere(q, p);
      const sql = `
        select l.id, l.lat, l.lng, l.property_type, l.coord_source, l.address, l.price_amount,
               l.currency, l.price_period, l.price_eur_norm,
               (select count(*) from listings x where x.status = 'active' and x.lat = l.lat and x.lng = l.lng)::int as pin_shared_by
        from listings l join areas a on a.id = l.area_id join cities c on c.id = a.city_id
        where ${where}
          and l.lat between ${p.add(minLat)} and ${p.add(maxLat)}
          and l.lng between ${p.add(minLng)} and ${p.add(maxLng)}
        limit ${MAX_ROWS}`;
      const { rows } = await pool.query<Row>(sql, p.values);
      const { markers, groups } = groupForMap(rows, q.zoom);
      res.json({ total: rows.length, truncated: rows.length >= MAX_ROWS, markers, groups });
    }),
  );

  return router;
}
