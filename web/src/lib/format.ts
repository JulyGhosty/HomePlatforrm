import type { Price } from '../api/types';
import type { Locale, TFunction } from '../i18n';

const INTL_LOCALE: Record<Locale, string> = { en: 'en-GB', ru: 'ru-RU' };

export const intlLocale = (locale: Locale) => INTL_LOCALE[locale];

/** 1 200 000 → "1,200,000" / "1 200 000", following the UI language. */
export const formatNumber = (n: number, locale: Locale): string =>
  new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 0 }).format(n);

const currencySymbol = (currency: string, locale: Locale): string =>
  new Intl.NumberFormat(intlLocale(locale), { style: 'currency', currency, currencyDisplay: 'narrowSymbol' })
    .formatToParts(0)
    .find((p) => p.type === 'currency')?.value ?? currency;

/** "€1,200 /mo", "$450,000", "£95 /day". */
export function formatPrice(price: Price, locale: Locale, t: TFunction): string {
  const money = new Intl.NumberFormat(intlLocale(locale), {
    style: 'currency',
    currency: price.currency,
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(price.amount);
  if (price.period === 'month') return `${money} ${t('period.month')}`;
  if (price.period === 'day') return `${money} ${t('period.day')}`;
  return money;
}

/**
 * Short form for places too narrow for a grouped figure, like map pins:
 * 84 000 stays whole, 150 000 becomes "150K", 1 100 000 "1.1M". K and M stay
 * Latin in every language — localised abbreviations are longer than what they replace.
 */
export function formatCompact(value: number, locale: Locale): string {
  const abs = Math.abs(value);
  if (abs < 100_000) return formatNumber(value, locale);
  if (abs < 1_000_000) {
    const k = Math.round(value / 1000);
    if (Math.abs(k) < 1000) return `${formatNumber(k, locale)}K`;
  }
  const m = Math.round((value / 1_000_000) * 10) / 10;
  return `${new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 1 }).format(m)}M`;
}

/** A price for a map pin: symbol + compact amount, with the rent period dropped (the map says it elsewhere). */
export function formatPinPrice(price: Price, locale: Locale): string {
  return `${currencySymbol(price.currency, locale)}${formatCompact(price.amount, locale)}`;
}

export const formatArea = (sqm: number, locale: Locale): string =>
  `${new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 1 }).format(sqm)} ${locale === 'ru' ? 'м²' : 'm²'}`;

export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
}
