import type { PriceEvent } from '../api/types';

export interface SparkPoint {
  x: number;
  y: number;
  event: PriceEvent;
}

export interface Sparkline {
  points: SparkPoint[];
  /** SVG path of the step line: the price holds until the next change. */
  line: string;
  /** The same path closed down to the baseline, for the fill. */
  area: string;
  /** % change from the first to the last price (negative = a cut). */
  changePct: number;
}

/**
 * Lay a price history out in a `width` × `height` box with `pad` around it.
 * Prices are compared in normalised EUR, so a history is plotted in one unit even
 * if the advertised currency changed. Time runs left to right on a true time scale.
 * Returns null when there is nothing to draw (fewer than two events).
 */
export function buildSparkline(events: PriceEvent[], width: number, height: number, pad = 12): Sparkline | null {
  if (events.length < 2) return null;
  const sorted = [...events].sort((a, b) => +new Date(a.observedAt) - +new Date(b.observedAt));
  const t0 = +new Date(sorted[0]!.observedAt);
  const t1 = +new Date(sorted[sorted.length - 1]!.observedAt);
  const prices = sorted.map((e) => e.priceEurNorm);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);

  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const x = (t: number) => pad + (t1 === t0 ? 0 : ((t - t0) / (t1 - t0)) * innerW);
  // A flat history sits mid-height rather than on an edge.
  const y = (p: number) => (hi === lo ? height / 2 : pad + (1 - (p - lo) / (hi - lo)) * innerH);

  const points = sorted.map((event) => ({ x: x(+new Date(event.observedAt)), y: y(event.priceEurNorm), event }));

  // Step line: horizontal to the next change, then straight to the new price.
  let line = `M${points[0]!.x.toFixed(1)} ${points[0]!.y.toFixed(1)}`;
  for (let i = 1; i < points.length; i++) {
    const p = points[i]!;
    line += ` H${p.x.toFixed(1)} V${p.y.toFixed(1)}`;
  }
  const last = points[points.length - 1]!;
  const baseline = height - pad;
  const area = `${line} V${baseline} H${points[0]!.x.toFixed(1)} Z`;
  // `last` is held to the right edge so a long-unchanged price still reads as such.
  if (last.x < width - pad) line += ` H${(width - pad).toFixed(1)}`;

  const first = sorted[0]!.priceEurNorm;
  const changePct = Math.round(((sorted[sorted.length - 1]!.priceEurNorm - first) / first) * 100);
  return { points, line, area, changePct };
}
