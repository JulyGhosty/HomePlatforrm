import { Link } from 'react-router-dom';
import type { GuideCategory, GuideSummary } from '../api/types';
import { useT } from '../i18n';
import { Icon, type IconName } from './Icon';

export const CATEGORY_ICON: Record<GuideCategory, IconName> = {
  overview: 'book',
  advice: 'bulb',
  checklist: 'check',
  warning: 'alert',
  howto: 'info',
  reference: 'book',
};

export function GuideCard({ guide, featured = false }: { guide: GuideSummary; featured?: boolean }) {
  const t = useT();
  return (
    <Link to={`/guides/${guide.id}`} className={`guide-card guide-${guide.category}${featured ? ' guide-card-featured' : ''}`}>
      <span className="guide-icon">
        <Icon name={CATEGORY_ICON[guide.category]} size={featured ? 26 : 22} />
      </span>
      <span className="guide-text">
        <span className="guide-meta">
          {t(`guides.category.${guide.category}`)} · {t('guides.minutes', { count: guide.readMinutes })}
        </span>
        <strong className="guide-title">{guide.title}</strong>
        <span className="guide-summary">{guide.summary}</span>
      </span>
      <Icon name="chevron-right" size={18} className="guide-chevron" />
    </Link>
  );
}
