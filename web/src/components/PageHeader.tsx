import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useT } from '../i18n';
import { Icon } from './Icon';

interface Props {
  title: ReactNode;
  /** Where "back" goes when there is no history to return to (a deep link, a reload). */
  fallback?: string;
  actions?: ReactNode;
}

/** Title bar for pages that sit on top of the tabs and need a way back. */
export function PageHeader({ title, fallback = '/', actions }: Props) {
  const navigate = useNavigate();
  const t = useT();
  const back = () => {
    // `idx` is set by react-router on every entry it creates; 0 means this is the first page of the session.
    if ((window.history.state as { idx?: number } | null)?.idx) navigate(-1);
    else navigate(fallback, { replace: true });
  };
  return (
    <div className="page-header">
      <button type="button" className="icon-btn" onClick={back} aria-label={t('nav.back')}>
        <Icon name="chevron-left" size={22} />
      </button>
      <h1 className="page-title">{title}</h1>
      <div className="page-actions">{actions}</div>
    </div>
  );
}
