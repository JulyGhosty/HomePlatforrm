import { useState } from 'react';
import { ActiveFilters } from '../components/ActiveFilters';
import { FilterControls } from '../components/FilterControls';
import { Icon } from '../components/Icon';
import { ListingCard, ListingCardSkeleton } from '../components/ListingCard';
import { PageHeader } from '../components/PageHeader';
import { Sheet } from '../components/Sheet';
import { EmptyState, ErrorState } from '../components/States';
import { useListingSearch } from '../hooks/queries';
import { useT } from '../i18n';
import { SORTS } from '../lib/filters';
import { activeFilterCount } from '../lib/filters';
import { useFilters } from '../lib/FiltersContext';
import '../styles/listings.css';

export function ResultsPage() {
  const t = useT();
  const { filters, patch, clear } = useFilters();
  const [sheetOpen, setSheetOpen] = useState(false);
  const search = useListingSearch(filters);

  const items = search.data?.pages.flatMap((p) => p.items) ?? [];
  const total = search.data?.pages[0]?.total ?? 0;
  const count = activeFilterCount(filters);

  return (
    <div className="page">
      <PageHeader
        title={t('results.title')}
        fallback="/search"
        actions={
          <button type="button" className="btn btn-sm" onClick={() => setSheetOpen(true)}>
            <Icon name="filter" size={16} />
            {t('filters.button')}
            {count > 0 && <span className="count-dot">{count}</span>}
          </button>
        }
      />

      <ActiveFilters />

      <div className="toolbar">
        <p className="muted" aria-live="polite">
          {search.isSuccess ? t('results.count', { count: total }) : ' '}
        </p>
        <label className="sort">
          <span className="sr-only">{t('sort.label')}</span>
          <select className="input input-sm" value={filters.sort} onChange={(e) => patch({ sort: e.target.value as typeof filters.sort })}>
            {SORTS.map((s) => (
              <option key={s} value={s}>
                {t(`sort.${s}`)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {search.isError ? (
        <ErrorState error={search.error} onRetry={() => search.refetch()} />
      ) : search.isPending ? (
        <div className="card-grid">
          {Array.from({ length: 6 }, (_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState title={t('results.empty')}>
          <p>{t('results.emptyHint')}</p>
          {count > 0 && (
            <button type="button" className="btn" onClick={clear}>
              {t('search.clear')}
            </button>
          )}
        </EmptyState>
      ) : (
        <>
          <div className="card-grid">
            {items.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
          <div className="load-more">
            <p className="muted small">{t('results.shown', { shown: items.length, total })}</p>
            {search.hasNextPage && (
              <button type="button" className="btn" disabled={search.isFetchingNextPage} onClick={() => search.fetchNextPage()}>
                {t('results.loadMore')}
              </button>
            )}
          </div>
        </>
      )}

      <Sheet
        open={sheetOpen}
        title={t('filters.title')}
        onClose={() => setSheetOpen(false)}
        footer={
          <div className="sheet-actions">
            <button type="button" className="btn" onClick={clear}>
              {t('search.clear')}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setSheetOpen(false)}>
              {t('common.done')}
            </button>
          </div>
        }
      >
        <FilterControls />
      </Sheet>
    </div>
  );
}
