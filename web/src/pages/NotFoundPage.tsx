import { Link } from 'react-router-dom';
import { EmptyState } from '../components/States';
import { useT } from '../i18n';

export function NotFoundPage() {
  const t = useT();
  return (
    <div className="page">
      <EmptyState title={t('error.notFound')}>
        <Link className="btn" to="/">
          {t('nav.home')}
        </Link>
      </EmptyState>
    </div>
  );
}
