import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { CATEGORY_ICON, GuideCard } from '../components/GuideCard';
import { GuideBody } from '../components/GuideBody';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, ErrorState, Spinner } from '../components/States';
import { useGuide, useGuides } from '../hooks/queries';
import { useT } from '../i18n';
import '../styles/guides.css';

export function GuidePage() {
  const { id } = useParams();
  const t = useT();
  const guide = useGuide(id);
  const siblings = useGuides(guide.data?.topic);

  const back = guide.data?.topic === 'buy' ? '/guides?topic=buy' : '/guides';
  if (guide.isPending) {
    return (
      <div className="page page-narrow">
        <PageHeader title="" fallback="/guides" />
        <Spinner />
      </div>
    );
  }
  if (guide.isError) {
    const missing = guide.error instanceof ApiError && guide.error.status === 404;
    return (
      <div className="page page-narrow">
        <PageHeader title="" fallback="/guides" />
        {missing ? (
          <EmptyState title={t('guides.notFound')}>
            <Link className="btn" to="/guides">
              {t('guides.title')}
            </Link>
          </EmptyState>
        ) : (
          <ErrorState error={guide.error} onRetry={() => guide.refetch()} />
        )}
      </div>
    );
  }

  const g = guide.data;
  const list = siblings.data ?? [];
  const next = list.length > 1 ? list[(list.findIndex((x) => x.id === g.id) + 1) % list.length] : undefined;

  return (
    <div className="page page-narrow">
      <PageHeader title={t(`guides.${g.topic}`)} fallback={back} />
      <article>
        <p className={`guide-kicker guide-${g.category}`}>
          <Icon name={CATEGORY_ICON[g.category]} size={16} />
          {t(`guides.category.${g.category}`)} · {t('guides.minutes', { count: g.readMinutes })}
        </p>
        <h1 className="guide-heading">{g.title}</h1>
        <p className="guide-lead">{g.summary}</p>
        <GuideBody blocks={g.body} />
      </article>
      <p className="muted small guides-disclaimer">{t('guides.disclaimer')}</p>
      {next && next.id !== g.id && (
        <section className="guides-section">
          <h2 className="section-label">{t('guides.next')}</h2>
          <GuideCard guide={next} />
        </section>
      )}
    </div>
  );
}
