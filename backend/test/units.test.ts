import { describe, expect, it } from 'vitest';
import { bedroomRange } from '../src/api/filters.js';
import { locationConfidence } from '../src/api/dto.js';
import { verdictFor } from '../src/api/pricing.js';
import { groupForMap } from '../src/api/map.js';

describe('bedroomRange', () => {
  it('maps bucket tokens to ranges', () => {
    expect(bedroomRange('1')).toEqual([0, 1]);
    expect(bedroomRange('2')).toEqual([2, 2]);
    expect(bedroomRange('4+')).toEqual([4, null]);
    expect(bedroomRange('5+')).toEqual([5, null]);
  });
});

describe('verdictFor', () => {
  it.each([
    [-30, 'below'], [-8, 'below'], [-7, 'fair'], [0, 'fair'], [7, 'fair'],
    [8, 'above'], [19, 'above'], [20, 'high'], [55, 'high'],
  ])('%i%% from the median is %s', (delta, expected) => {
    expect(verdictFor(delta)).toBe(expected);
  });
});

describe('locationConfidence', () => {
  it('only trusts an exact pin with an address that few listings share', () => {
    expect(locationConfidence('exact', 1, true)).toBe('exact');
    expect(locationConfidence('exact', 2, true)).toBe('exact');
    expect(locationConfidence('exact', 3, true)).toBe('approximate');
    expect(locationConfidence('exact', 1, false)).toBe('approximate');
    expect(locationConfidence('area', 1, true)).toBe('area_centre');
    expect(locationConfidence('city', 1, true)).toBe('city_centre');
  });
});

describe('groupForMap', () => {
  const row = (id: string, lat: number, lng: number) => ({
    id, lat, lng, property_type: 'apartment', coord_source: 'exact', address: 'Rua A 1',
    price_amount: 1000, currency: 'EUR', price_period: 'month' as const, price_eur_norm: 1000, pin_shared_by: 1,
  });

  it('keeps distant listings as markers and merges near ones', () => {
    const { markers, groups } = groupForMap([row('a', 38.7, -9.1), row('b', 38.7001, -9.1001), row('c', 41.1, -8.6)], 10);
    expect(markers.map((m) => m.listingId)).toEqual(['c']);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.count).toBe(2);
    expect(groups[0]?.kind).toBe('cluster');
  });

  it('calls listings on one point a stack, however far in the user zooms out', () => {
    const { groups } = groupForMap([row('a', 38.7, -9.1), row('b', 38.7, -9.1)], 8);
    expect(groups[0]?.kind).toBe('stack');
    expect(groups[0]?.listingIds).toEqual(['a', 'b']);
  });
});
