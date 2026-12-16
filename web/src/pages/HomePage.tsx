import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Operation } from '../api/types';
import { GuideCard } from '../components/GuideCard';
import { Icon } from '../components/Icon';
import { ListingCard, ListingCardSkeleton } from '../components/ListingCard';
import { ErrorState } from '../components/States';
import { useFeed, useGuides } from '../hooks/queries';
import { useT } from '../i18n';
import { useFilters } from '../lib/FiltersContext';
import { EMPTY_FILTERS } from '../lib/filters';
import '../styles/listings.css';

function FeedSection({
  title,
  changes,
  size,
  onSeeAll,
}: {
  title: string;
  changes: Parameters<typeof useFeed>[0];
  size: number;
  onSeeAll: () => void;
}) {
  const t = useT();
  const feed = useFeed(changes, size);
  return (
    <section className="home-section">
      <div className="section-head">
        <h2>{title}</h2>
        <button type="button" className="link-btn" onClick={onSeeAll}>
          {t('common.seeAll')}
        </button>
      </div>
      {feed.isError ? (
        <ErrorState error={feed.error} onRetry={() => feed.refetch()} />
      ) : (
        <div className="card-grid">
          {feed.isPending
            ? Array.from({ length: Math.min(size, 4) }, (_, i) => <ListingCardSkeleton key={i} />)
            : feed.data.items.map((l) => <ListingCard key={l.id} listing={l} />)}
        </div>
      )}
    </section>
  );
}

function GuidePick() {
  const t = useT();
  const guides = useGuides('rent');
  const pick = guides.data?.find((g) => g.featured);
  if (!pick) return null;
  return (
    <section className="home-section">
      <div className="section-head">
        <h2>{t('guides.pick')}</h2>
        <Link to="/guides" className="link-btn">
          {t('common.seeAll')}
        </Link>
      </div>
      <GuideCard guide={pick} featured />
    </section>
  );
}

export function HomePage() {
  const t = useT();
  const navigate = useNavigate();
  const { set } = useFilters();
  const [question, setQuestion] = useState('');

  const browse = (changes: Partial<typeof EMPTY_FILTERS>) => {
    set({ ...EMPTY_FILTERS, ...changes });
    navigate('/search/results');
  };
  const byOperation = (operation: Operation) => () => browse({ operation });

  return (
    <div className="page">
      <section className="hero">
        <h1>{t('app.tagline')}</h1>
        <form
          className="hero-search"
          onSubmit={(e) => {
            e.preventDefault();
            const ask = question.trim();
            navigate('/assistant', { state: ask ? { ask } : null });
          }}
        >
          <Icon name="chat" />
          <input
            className="hero-search-input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t('home.askHint')}
            aria-label={t('assistant.title')}
            enterKeyHint="send"
            autoComplete="off"
          />
          <Link to="/search" className="hero-search-filter" aria-label={t('home.filtersLabel')}>
            <Icon name="filter" />
          </Link>
        </form>
        <div className="chip-row">
          <button type="button" className="chip" onClick={byOperation('rent')}>
            <Icon name="key" size={16} /> {t('operation.rent')}
          </button>
          <button type="button" className="chip" onClick={byOperation('buy')}>
            <Icon name="tag" size={16} /> {t('operation.buy')}
          </button>
          <Link to="/map" className="chip">
            <Icon name="map" size={16} /> {t('nav.map')}
          </Link>
        </div>
      </section>

      <FeedSection
        title={t('home.newest')}
        changes={{ sort: 'newest' }}
        size={8}
        onSeeAll={() => browse({ sort: 'newest' })}
      />
      <FeedSection
        title={t('home.reduced')}
        changes={{ sort: 'reduced' }}
        size={4}
        onSeeAll={() => browse({ sort: 'reduced' })}
      />
      <GuidePick />
    </div>
  );
}
