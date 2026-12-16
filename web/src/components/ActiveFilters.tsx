import type { ReactNode } from 'react';
import { useConfig } from '../hooks/queries';
import { useI18n } from '../i18n';
import { sortBuckets, type Filters } from '../lib/filters';
import { useFilters } from '../lib/FiltersContext';
import { formatNumber } from '../lib/format';
import { propertyTypeLabel, rentTermLabel } from '../lib/labels';
import { Icon } from './Icon';

export interface FilterChip {
  key: string;
  label: ReactNode;
  /** Plain-text wording, for screen readers and for chat replies. */
  text: string;
  /** The change that takes this filter away. */
  remove: Partial<Filters>;
}

/** One chip per filter in force, in a fixed order. */
export function useFilterChips(filters: Filters): FilterChip[] {
  const { t, locale } = useI18n();
  const { data: config } = useConfig();

  const chips: FilterChip[] = [];
  const add = (key: string, text: string, remove: Partial<Filters>, label: ReactNode = text) =>
    chips.push({ key, label, text, remove });

  if (filters.q?.trim()) add('q', `“${filters.q.trim()}”`, { q: undefined });
  if (filters.operation) add('op', t(`operation.${filters.operation}`), { operation: undefined, rentTerm: undefined });
  if (filters.rentTerm) add('term', rentTermLabel(t, filters.rentTerm), { rentTerm: undefined });
  if (filters.propertyType) add('type', propertyTypeLabel(t, filters.propertyType), { propertyType: undefined });
  if (filters.bedrooms.length) {
    const text = sortBuckets(filters.bedrooms).join(', ');
    add('beds', `${text} ${t('filters.bedrooms').toLowerCase()}`, { bedrooms: [] }, (
      <>
        {text} <Icon name="bed" size={14} />
      </>
    ));
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const sym = filters.currency;
    const lo = filters.minPrice !== undefined ? formatNumber(filters.minPrice, locale) : '';
    const hi = filters.maxPrice !== undefined ? formatNumber(filters.maxPrice, locale) : '';
    const text =
      lo && hi ? `${lo}–${hi} ${sym}` : lo ? `≥ ${lo} ${sym}` : `≤ ${hi} ${sym}`;
    add('price', text, { minPrice: undefined, maxPrice: undefined });
  }
  if (filters.city) {
    const name = config?.cities.find((c) => c.slug === filters.city)?.name ?? filters.city;
    add('city', name, { city: undefined, areas: [] });
  }
  for (const slug of filters.areas) {
    const name = config?.areas.find((a) => a.slug === slug)?.name ?? slug;
    add(`area-${slug}`, name, { areas: filters.areas.filter((a) => a !== slug) });
  }
  return chips;
}

/** The filters in force, each removable with one tap. */
export function ActiveFilters() {
  const { t } = useI18n();
  const { filters, patch } = useFilters();
  const chips = useFilterChips(filters);

  if (!chips.length) return null;
  return (
    <div className="chip-row active-filters">
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          className="chip chip-removable"
          aria-label={t('filters.remove', { label: c.text })}
          onClick={() => patch(c.remove)}
        >
          {c.label}
          <Icon name="close" size={14} />
        </button>
      ))}
    </div>
  );
}
