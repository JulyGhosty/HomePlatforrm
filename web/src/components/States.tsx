import type { ReactNode } from 'react';
import { ApiError } from '../api/client';
import { useT } from '../i18n';

export function Spinner() {
  return <div className="spinner" role="status" aria-label="Loading" />;
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="state">
      <p className="state-title">{title}</p>
      {children}
    </div>
  );
}

/** A failed request, with a retry. Distinguishes "server unreachable" from other errors. */
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const t = useT();
  const offline = error instanceof ApiError && error.status === 0;
  return (
    <div className="state" role="alert">
      <p className="state-title">{offline ? t('error.network') : t('error.generic')}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          {t('common.retry')}
        </button>
      )}
    </div>
  );
}
