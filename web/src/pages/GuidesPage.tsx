import { useSearchParams } from 'react-router-dom';
import type { GuideCategory, GuideTopic } from '../api/types';
import { GuideCard } from '../components/GuideCard';
import { EmptyState, ErrorState, Spinner } from '../components/States';
import { useGuides } from '../hooks/queries';
import { useT } from '../i18n';
import '../styles/guides.css';

const CATEGORY_ORDER: GuideCategory[] = ['advice', 'howto', 'checklist', 'warning', 'reference'];

export function GuidesPage() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const topic: GuideTopic = params.get('topic') === 'buy' ? 'buy' : 'rent';
  const guides = useGuides(topic);

  const featured = guides.data?.find((g) => g.featured);
  const rest = guides.data?.filter((g) => g !== featured) ?? [];
  const groups = CATEGORY_ORDER.map((category) => ({ category, items: rest.filter((g) => g.category === category) })).filter(
    (g) => g.items.length > 0,
  );

  return (
    <div className="page page-narrow">
      <div className="page-header">
        <h1 className="page-title">{t('guides.title')}</h1>
      </div>

      <div className="segmented guides-tabs" role="tablist">
        {(['rent', 'buy'] as const).map((tp) => (
          <button
            key={tp}
            type="button"
            role="tab"
            aria-selected={topic === tp}
            aria-checked={topic === tp}
            onClick={() => setParams(tp === 'rent' ? {} : { topic: tp }, { replace: true })}
          >
            {t(`guides.${tp}`)}
          </button>
        ))}
      </div>

      {guides.isPending && <Spinner />}
      {guides.isError && <ErrorState error={guides.error} onRetry={() => guides.refetch()} />}
      {guides.isSuccess && guides.data.length === 0 && <EmptyState title={t('guides.empty')} />}

      {featured && (
        <section className="guides-section">
          <h2 className="section-label">{t('guides.featured')}</h2>
          <GuideCard guide={featured} featured />
        </section>
      )}
      {groups.map(({ category, items }) => (
        <section key={category} className="guides-section">
          <h2 className="section-label">{t(`guides.category.${category}`)}</h2>
          <div className="guide-list">
            {items.map((g) => (
              <GuideCard key={g.id} guide={g} />
            ))}
          </div>
        </section>
      ))}

      <p className="muted small guides-disclaimer">{t('guides.disclaimer')}</p>
    </div>
  );
}
