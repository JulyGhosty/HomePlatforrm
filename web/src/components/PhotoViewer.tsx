import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ListingMedia } from '../api/types';
import { useT } from '../i18n';
import { Icon } from './Icon';

interface Props {
  media: ListingMedia[];
  start: number;
  title: string;
  onClose: () => void;
  /** Keeps the gallery behind in step, so closing returns to the photo last seen. */
  onChange?: (index: number) => void;
}

/** Full-screen photo viewer: arrow keys, Esc, swipe, and neighbours preloaded. */
export function PhotoViewer({ media, start, title, onClose, onChange }: Props) {
  const t = useT();
  const [index, setIndex] = useState(start);
  const startX = useRef<number | null>(null);
  const count = media.length;

  const go = (delta: number) =>
    setIndex((i) => {
      const next = (i + delta + count) % count;
      onChange?.(next);
      return next;
    });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Warm the cache for the photos either side of this one.
  useEffect(() => {
    for (const d of [-1, 1]) {
      const m = media[(index + d + count) % count];
      if (m) new Image().src = m.url;
    }
  }, [index, media, count]);

  const current = media[index]!;
  return createPortal(
    <div
      className="viewer"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="viewer-bar">
        <span>{t('detail.photo', { n: index + 1, total: count })}</span>
        <button type="button" className="icon-btn viewer-btn" onClick={onClose} aria-label={t('common.close')} autoFocus>
          <Icon name="close" size={22} />
        </button>
      </div>
      <img className="viewer-img" src={current.url} alt={`${title} — ${t('detail.photo', { n: index + 1, total: count })}`} draggable={false} />
      {count > 1 && (
        <>
          <button type="button" className="viewer-nav viewer-prev" onClick={() => go(-1)} aria-label={t('detail.prevPhoto')}>
            <Icon name="chevron-left" size={28} />
          </button>
          <button type="button" className="viewer-nav viewer-next" onClick={() => go(1)} aria-label={t('detail.nextPhoto')}>
            <Icon name="chevron-right" size={28} />
          </button>
        </>
      )}
    </div>,
    document.body,
  );
}
