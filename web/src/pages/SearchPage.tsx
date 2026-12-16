import { useNavigate } from 'react-router-dom';
import { FilterControls } from '../components/FilterControls';
import { Icon } from '../components/Icon';
import { useMatchCount } from '../hooks/queries';
import { useDebounced } from '../hooks/useDebounced';
import { useT } from '../i18n';
import { activeFilterCount } from '../lib/filters';
import { useFilters } from '../lib/FiltersContext';
import '../styles/listings.css';

export function SearchPage() {
  const t = useT();
  const navigate = useNavigate();
  const { filters, patch, clear } = useFilters();
  // Counting on every keystroke would be a request per letter.
  const count = useMatchCount(useDebounced(filters));

  const total = count.data;
  const label = total === undefined ? t('search.title') : total === 0 ? t('search.showNone') : t('search.show', { count: total });

  return (
    <div className="page page-narrow">
      <div className="page-header">
        <h1 className="page-title">{t('search.title')}</h1>
        {activeFilterCount(filters) > 0 && (
          <button type="button" className="link-btn" onClick={clear}>
            {t('search.clear')}
          </button>
        )}
      </div>

      <form
        className="search-form"
        onSubmit={(e) => {
          e.preventDefault();
          navigate('/search/results');
        }}
      >
        <label className="search-input">
          <Icon name="search" />
          <input
            type="search"
            className="search-input-field"
            placeholder={t('search.placeholder')}
            value={filters.q ?? ''}
            onChange={(e) => patch({ q: e.target.value || undefined })}
            aria-label={t('search.placeholder')}
          />
        </label>

        <FilterControls />

        <div className="sticky-action">
          <button type="submit" className="btn btn-primary btn-block" disabled={total === 0}>
            {label}
          </button>
        </div>
      </form>
    </div>
  );
}
