import { useEffect, useState } from 'react';
import type { Currency, Operation, PropertyType, RentTerm } from '../api/types';
import { useConfig } from '../hooks/queries';
import { useT } from '../i18n';
import { BEDROOM_BUCKETS, PROPERTY_TYPE_CHIPS, RENT_TERMS } from '../lib/filters';
import { useFilters } from '../lib/FiltersContext';
import { propertyTypeLabel, rentTermLabel } from '../lib/labels';
import { Icon } from './Icon';

export type FilterSection = 'operation' | 'rentTerm' | 'bedrooms' | 'propertyType' | 'price' | 'place';

export const ALL_SECTIONS: FilterSection[] = ['operation', 'rentTerm', 'propertyType', 'bedrooms', 'price', 'place'];

/** Every control writes straight to the shared filters; there is no draft and no "apply". */
export function FilterControls({ sections = ALL_SECTIONS }: { sections?: FilterSection[] }) {
  return (
    <div className="filter-controls">
      {sections.map((s) => (
        <FilterField key={s} section={s} />
      ))}
    </div>
  );
}

function FilterField({ section }: { section: FilterSection }) {
  const t = useT();
  const { filters } = useFilters();
  if (section === 'rentTerm' && filters.operation === 'buy') return null;

  const labels: Record<FilterSection, string> = {
    operation: t('filters.operation'),
    rentTerm: t('filters.rentTerm'),
    bedrooms: t('filters.bedrooms'),
    propertyType: t('filters.propertyType'),
    price: t('filters.price'),
    place: t('filters.place'),
  };
  const control = {
    operation: <OperationControl />,
    rentTerm: <RentTermControl />,
    bedrooms: <BedroomsControl />,
    propertyType: <PropertyTypeControl />,
    price: <PriceControl />,
    place: <PlaceControl />,
  }[section];

  return (
    <fieldset className="field">
      <legend className="field-label">{labels[section]}</legend>
      {control}
    </fieldset>
  );
}

function OperationControl() {
  const t = useT();
  const { filters, patch } = useFilters();
  const options: { value: Operation | undefined; label: string }[] = [
    { value: undefined, label: t('filters.all') },
    { value: 'rent', label: t('operation.rent') },
    { value: 'buy', label: t('operation.buy') },
  ];
  return (
    <div className="segmented" role="radiogroup">
      {options.map((o) => (
        <button
          key={o.label}
          type="button"
          role="radio"
          aria-checked={filters.operation === o.value}
          onClick={() => patch({ operation: o.value })}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function RentTermControl() {
  const t = useT();
  const { filters, patch } = useFilters();
  const options: { value: RentTerm | undefined; label: string }[] = [
    { value: undefined, label: t('common.any') },
    ...RENT_TERMS.map((term) => ({ value: term, label: rentTermLabel(t, term) })),
  ];
  return (
    <div className="chip-row" role="radiogroup">
      {options.map((o) => (
        <button
          key={o.label}
          type="button"
          role="radio"
          className="chip"
          aria-checked={filters.rentTerm === o.value}
          onClick={() => patch({ rentTerm: o.value })}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Many buckets at once, with "Any" as the one that clears the rest. */
function BedroomsControl() {
  const t = useT();
  const { filters, patch } = useFilters();
  const selected = filters.bedrooms;
  const toggle = (bucket: string) =>
    patch({ bedrooms: selected.includes(bucket) ? selected.filter((b) => b !== bucket) : [...selected, bucket] });
  return (
    <>
      <div className="chip-row">
        <button type="button" className="chip" aria-pressed={selected.length === 0} onClick={() => patch({ bedrooms: [] })}>
          {t('common.any')}
        </button>
        {BEDROOM_BUCKETS.map((b) => (
          <button key={b} type="button" className="chip" aria-pressed={selected.includes(b)} onClick={() => toggle(b)}>
            {b}
          </button>
        ))}
      </div>
      <p className="field-hint">{t('filters.bedroomsHint')}</p>
    </>
  );
}

function PropertyTypeControl() {
  const t = useT();
  const { filters, patch } = useFilters();
  const options: (PropertyType | undefined)[] = [undefined, ...PROPERTY_TYPE_CHIPS];
  return (
    <div className="chip-row" role="radiogroup">
      {options.map((p) => (
        <button
          key={p ?? 'any'}
          type="button"
          role="radio"
          className="chip"
          aria-checked={filters.propertyType === p}
          onClick={() => patch({ propertyType: p })}
        >
          {p ? propertyTypeLabel(t, p) : t('common.any')}
        </button>
      ))}
    </div>
  );
}

const toNumber = (s: string): number | undefined => {
  const n = Number(s.replace(/\s/g, ''));
  return s.trim() === '' || !Number.isFinite(n) || n < 0 ? undefined : n;
};

/** Min/max price. Seeded from, and kept in step with, the filters — a box must never disagree with the filter in force. */
function PriceControl() {
  const t = useT();
  const { filters, patch } = useFilters();
  const [min, setMin] = useState(filters.minPrice?.toString() ?? '');
  const [max, setMax] = useState(filters.maxPrice?.toString() ?? '');

  // The bounds can also change from elsewhere (a removed chip, "Clear all", the assistant).
  // Compare by parsed value so a half-typed "3." is not wiped under the cursor.
  useEffect(() => {
    if (toNumber(min) !== filters.minPrice) setMin(filters.minPrice?.toString() ?? '');
    if (toNumber(max) !== filters.maxPrice) setMax(filters.maxPrice?.toString() ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.minPrice, filters.maxPrice]);

  return (
    <>
      <div className="price-row">
        <label className="input-label">
          <span className="sr-only">{t('filters.min')}</span>
          <input
            className="input"
            inputMode="numeric"
            placeholder={t('filters.min')}
            value={min}
            onChange={(e) => {
              setMin(e.target.value);
              patch({ minPrice: toNumber(e.target.value) });
            }}
          />
        </label>
        <span aria-hidden="true">–</span>
        <label className="input-label">
          <span className="sr-only">{t('filters.max')}</span>
          <input
            className="input"
            inputMode="numeric"
            placeholder={t('filters.max')}
            value={max}
            onChange={(e) => {
              setMax(e.target.value);
              patch({ maxPrice: toNumber(e.target.value) });
            }}
          />
        </label>
        <label className="input-label price-currency">
          <span className="sr-only">{t('filters.currency')}</span>
          <select
            className="input"
            value={filters.currency}
            onChange={(e) => patch({ currency: e.target.value as Currency })}
          >
            {(['EUR', 'USD', 'GBP'] as const).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="field-hint">{filters.operation === 'buy' ? t('filters.priceHintBuy') : t('filters.priceHintRent')}</p>
    </>
  );
}

function PlaceControl() {
  const t = useT();
  const { filters, patch } = useFilters();
  const { data: config } = useConfig();
  if (!config) return null;
  const areas = config.areas.filter((a) => a.citySlug === filters.city);
  const toggleArea = (slug: string) =>
    patch({ areas: filters.areas.includes(slug) ? filters.areas.filter((a) => a !== slug) : [...filters.areas, slug] });

  return (
    <>
      <div className="chip-row" role="radiogroup" aria-label={t('filters.city')}>
        <button
          type="button"
          role="radio"
          className="chip"
          aria-checked={!filters.city}
          onClick={() => patch({ city: undefined, areas: [] })}
        >
          {t('common.any')}
        </button>
        {config.cities.map((c) => (
          <button
            key={c.slug}
            type="button"
            role="radio"
            className="chip"
            aria-checked={filters.city === c.slug}
            // A neighbourhood belongs to one city: changing city drops the old picks.
            onClick={() => patch({ city: c.slug, areas: filters.city === c.slug ? filters.areas : [] })}
          >
            <Icon name="pin" size={14} /> {c.name}
          </button>
        ))}
      </div>
      {areas.length > 0 && (
        <>
          <p className="field-hint">{t('filters.areas')}</p>
          <div className="chip-row">
            {areas.map((a) => (
              <button
                key={a.slug}
                type="button"
                className="chip"
                aria-pressed={filters.areas.includes(a.slug)}
                onClick={() => toggleArea(a.slug)}
              >
                {a.name}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}
