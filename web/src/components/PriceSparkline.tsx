import { useId } from 'react';
import type { PriceEvent } from '../api/types';
import { useI18n } from '../i18n';
import { formatDate, formatPrice } from '../lib/format';
import { buildSparkline } from '../lib/sparkline';

const W = 320;
const H = 110;

/** Step chart of a listing's price over time, with the first and current price labelled. */
export function PriceSparkline({ events }: { events: PriceEvent[] }) {
  const { t, locale } = useI18n();
  const gradientId = useId();
  const spark = buildSparkline(events, W, H);
  if (!spark) return null;

  const first = events[0]!;
  const last = events[events.length - 1]!;
  const label = (e: PriceEvent) => formatPrice({ amount: e.amount, currency: e.currency, period: e.period }, locale, t);
  const since = formatDate(first.observedAt, locale);
  const summary =
    spark.changePct < 0
      ? t('history.dropped', { pct: Math.abs(spark.changePct), date: since })
      : spark.changePct > 0
        ? t('history.rose', { pct: spark.changePct, date: since })
        : t('history.unchanged', { date: since });

  return (
    <figure className="spark">
      <figcaption className={`spark-summary ${spark.changePct < 0 ? 'is-drop' : ''}`}>{summary}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('history.chart')} className="spark-svg">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--primary)" stopOpacity="0.28" />
            <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={spark.area} fill={`url(#${gradientId})`} />
        <path d={spark.line} fill="none" stroke="var(--primary)" strokeWidth="2.2" strokeLinejoin="round" />
        {spark.points.map((p) => (
          <circle key={p.event.observedAt + p.event.kind} cx={p.x} cy={p.y} r={p.event.kind === 'first_seen' ? 3.5 : 4.5} fill="var(--surface)" stroke="var(--primary)" strokeWidth="2">
            <title>{`${label(p.event)} · ${formatDate(p.event.observedAt, locale)}`}</title>
          </circle>
        ))}
      </svg>
      <div className="spark-ends">
        <span>
          <small>{t('history.first')} · {since}</small>
          <strong>{label(first)}</strong>
        </span>
        <span className="spark-end-right">
          <small>{t('history.now')}</small>
          <strong>{label(last)}</strong>
        </span>
      </div>
    </figure>
  );
}
