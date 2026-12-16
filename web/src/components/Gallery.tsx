import { useEffect, useRef, useState } from 'react';
import type { ListingMedia } from '../api/types';
import { useT } from '../i18n';
import { Icon } from './Icon';
import { PhotoViewer } from './PhotoViewer';

/** Swipe distance (px) that counts as a deliberate flick rather than a tap. */
const SWIPE = 45;

/** Main photo with arrows, swipe and a thumbnail strip; tapping the photo opens the full-screen viewer. */
export function Gallery({ media, title }: { media: ListingMedia[]; title: string }) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const [viewer, setViewer] = useState(false);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const count = media.length;

  // Another listing's gallery must not start on photo 7 of the last one.
  useEffect(() => setIndex(0), [media]);

  if (count === 0) {
    return (
      <div className="gallery gallery-empty">
        <Icon name="image" size={40} />
        <p>{t('detail.noPhotos')}</p>
      </div>
    );
  }

  const go = (delta: number) => setIndex((i) => (i + delta + count) % count);
  const current = media[index]!;

  return (
    <div className="gallery">
      <div
        className="gallery-main"
        onPointerDown={(e) => {
          startX.current = e.clientX;
          swiped.current = false;
        }}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > SWIPE) {
            swiped.current = true;
            go(dx < 0 ? 1 : -1);
          }
        }}
        onPointerCancel={() => (startX.current = null)}
      >
        <button
          type="button"
          className="gallery-open"
          aria-label={t('detail.openPhoto')}
          onClick={() => !swiped.current && setViewer(true)}
        >
          <img src={current.url} alt={`${title} — ${t('detail.photo', { n: index + 1, total: count })}`} draggable={false} />
        </button>
        {count > 1 && (
          <>
            <button type="button" className="gallery-nav gallery-prev" onClick={() => go(-1)} aria-label={t('detail.prevPhoto')}>
              <Icon name="chevron-left" size={22} />
            </button>
            <button type="button" className="gallery-nav gallery-next" onClick={() => go(1)} aria-label={t('detail.nextPhoto')}>
              <Icon name="chevron-right" size={22} />
            </button>
            <span className="gallery-counter" aria-hidden="true">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="gallery-thumbs" role="tablist">
          {media.map((m, i) => (
            <button
              key={m.url}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={t('detail.photo', { n: i + 1, total: count })}
              className="gallery-thumb"
              onClick={() => setIndex(i)}
            >
              <img src={m.thumbUrl} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {viewer && <PhotoViewer media={media} start={index} title={title} onClose={() => setViewer(false)} onChange={setIndex} />}
    </div>
  );
}
