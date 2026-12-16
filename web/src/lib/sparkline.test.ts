import { describe, expect, it } from 'vitest';
import type { PriceEvent } from '../api/types';
import { buildSparkline } from './sparkline';

const ev = (day: number, eur: number, kind: PriceEvent['kind'] = 'price_change'): PriceEvent => ({
  kind,
  observedAt: new Date(Date.UTC(2026, 0, day)).toISOString(),
  amount: eur,
  currency: 'EUR',
  period: 'month',
  priceEurNorm: eur,
});

describe('buildSparkline', () => {
  it('draws nothing for fewer than two events', () => {
    expect(buildSparkline([], 300, 100)).toBeNull();
    expect(buildSparkline([ev(1, 1000, 'first_seen')], 300, 100)).toBeNull();
  });

  it('places lower prices lower on the chart and later events further right', () => {
    const s = buildSparkline([ev(1, 1000, 'first_seen'), ev(11, 900), ev(21, 900)], 300, 100)!;
    const [a, b, c] = s.points;
    expect(a!.x).toBeLessThan(b!.x);
    expect(b!.x).toBeLessThan(c!.x);
    expect(b!.y).toBeGreaterThan(a!.y); // SVG y grows downwards
    expect(c!.y).toBe(b!.y);
  });

  it('keeps every point inside the padded box', () => {
    const s = buildSparkline([ev(1, 500, 'first_seen'), ev(5, 1500), ev(30, 700)], 300, 100, 12)!;
    for (const p of s.points) {
      expect(p.x).toBeGreaterThanOrEqual(12);
      expect(p.x).toBeLessThanOrEqual(288);
      expect(p.y).toBeGreaterThanOrEqual(12);
      expect(p.y).toBeLessThanOrEqual(88);
    }
  });

  it('reports the change from first to last price', () => {
    expect(buildSparkline([ev(1, 1000, 'first_seen'), ev(9, 920)], 300, 100)!.changePct).toBe(-8);
    expect(buildSparkline([ev(1, 1000, 'first_seen'), ev(9, 1050)], 300, 100)!.changePct).toBe(5);
  });

  it('centres a flat history instead of pinning it to an edge', () => {
    const s = buildSparkline([ev(1, 1000, 'first_seen'), ev(9, 1000, 'relisted')], 300, 100)!;
    expect(s.points.every((p) => p.y === 50)).toBe(true);
  });

  it('builds a step path: horizontal then vertical', () => {
    const s = buildSparkline([ev(1, 1000, 'first_seen'), ev(11, 900)], 300, 100)!;
    expect(s.line).toMatch(/^M[\d.]+ [\d.]+ H[\d.]+ V[\d.]+/);
    expect(s.area.endsWith('Z')).toBe(true);
  });

  it('handles events on the same instant without dividing by zero', () => {
    const s = buildSparkline([ev(1, 1000, 'first_seen'), ev(1, 900)], 300, 100)!;
    expect(s.points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
  });
});
