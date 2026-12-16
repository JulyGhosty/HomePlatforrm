import type { Pool } from 'pg';

export type Verdict = 'below' | 'fair' | 'above' | 'high';

export interface FairPriceDto {
  verdict: Verdict;
  /** Signed % difference of this listing's price per m² from the peer median. */
  deltaPct: number;
  /** Peer median, EUR per m² (per month for rentals). */
  medianEurPerSqm: number;
  thisEurPerSqm: number;
  sampleSize: number;
  basisLevel: 'area' | 'city';
}

/** A wrong badge is worse than none, so a verdict needs at least this many peers. */
export const MIN_PEERS = { area: 8, city: 15 } as const;

/** Map a % difference from the median to a verdict. */
export function verdictFor(deltaPct: number): Verdict {
  if (deltaPct <= -8) return 'below';
  if (deltaPct < 8) return 'fair';
  if (deltaPct < 20) return 'above';
  return 'high';
}

interface Subject {
  id: string;
  operation: string;
  propertyType: string;
  rentTerm: string | null;
  areaId: number;
  cityId: number;
  areaSqm: number | null;
  priceEurNorm: number | null;
}

/**
 * Compare a listing with similar ones — same deal type and property type, price
 * per m² — first in its neighbourhood, and in its city when the neighbourhood is
 * too thin. Returns null when there is nothing honest to say (no price or floor
 * area, a daily rental, or too few peers).
 */
export async function fairPrice(pool: Pool, s: Subject): Promise<FairPriceDto | null> {
  if (!s.priceEurNorm || !s.areaSqm || s.rentTerm === 'daily') return null;
  const thisPerSqm = s.priceEurNorm / s.areaSqm;

  const peers = async (level: 'area' | 'city') => {
    const { rows } = await pool.query<{ n: number; median: number }>(
      `select count(*)::int as n,
              percentile_cont(0.5) within group (order by l.price_eur_norm / l.area_sqm) as median
       from listings l join areas a on a.id = l.area_id
       where l.status = 'active' and l.id <> $1
         and l.operation = $2 and l.property_type = $3
         and l.price_eur_norm is not null and l.area_sqm is not null
         and l.rent_term is distinct from 'daily'
         and ${level === 'area' ? 'l.area_id = $4' : 'a.city_id = $4'}`,
      [s.id, s.operation, s.propertyType, level === 'area' ? s.areaId : s.cityId],
    );
    return rows[0] as { n: number; median: number };
  };

  for (const level of ['area', 'city'] as const) {
    const { n, median } = await peers(level);
    if (n >= MIN_PEERS[level] && median > 0) {
      const deltaPct = Math.round((thisPerSqm / median - 1) * 100);
      return {
        verdict: verdictFor(deltaPct),
        deltaPct,
        medianEurPerSqm: Math.round(median * 10) / 10,
        thisEurPerSqm: Math.round(thisPerSqm * 10) / 10,
        sampleSize: n,
        basisLevel: level,
      };
    }
  }
  return null;
}
