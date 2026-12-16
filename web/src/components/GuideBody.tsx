import type { GuideBlock } from '../api/types';
import { useT } from '../i18n';
import { Icon } from './Icon';

/** Renders a guide's blocks: headings, paragraphs, lists and tip/warning callouts. */
export function GuideBody({ blocks }: { blocks: GuideBlock[] }) {
  const t = useT();
  return (
    <div className="guide-body">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'h':
            return <h2 key={i}>{b.text}</h2>;
          case 'p':
            return <p key={i}>{b.text}</p>;
          case 'ul':
            return (
              <ul key={i}>
                {b.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={i}>
                {b.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ol>
            );
          case 'callout':
            return (
              <aside key={i} className={`callout callout-${b.tone}`} role="note">
                <Icon name={b.tone === 'tip' ? 'bulb' : 'alert'} size={18} />
                <div>
                  <strong>{b.tone === 'tip' ? t('guides.tip') : t('guides.warn')}</strong>
                  <p>{b.text}</p>
                </div>
              </aside>
            );
        }
      })}
    </div>
  );
}
