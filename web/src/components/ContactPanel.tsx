import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../api/client';
import type { ContactKind } from '../api/types';
import { useT, type MessageKey } from '../i18n';
import { Icon, type IconName } from './Icon';

const ORDER: ContactKind[] = ['phone', 'whatsapp', 'email', 'website'];
const ICON: Record<ContactKind, IconName> = { phone: 'phone', whatsapp: 'chat', email: 'mail', website: 'globe' };
const LABEL: Record<ContactKind, MessageKey> = {
  phone: 'contact.phone',
  whatsapp: 'contact.whatsapp',
  email: 'contact.email',
  website: 'contact.website',
};
const ACTION: Record<ContactKind, MessageKey> = {
  phone: 'contact.call',
  whatsapp: 'contact.openWhatsapp',
  email: 'contact.sendEmail',
  website: 'contact.openWebsite',
};

/** The URL a revealed contact opens. */
export function contactHref(kind: ContactKind, value: string): string {
  if (kind === 'phone') return `tel:${value.replace(/\s/g, '')}`;
  if (kind === 'email') return `mailto:${value}`;
  return value;
}

/**
 * Contact buttons. Details are fetched only when asked for (and the server logs
 * each request), then shown in place with a call-to-action and a copy button.
 */
export function ContactPanel({ listingId, kinds }: { listingId: string; kinds: ContactKind[] }) {
  const t = useT();
  const [revealed, setRevealed] = useState<Partial<Record<ContactKind, string>>>({});
  const [copied, setCopied] = useState<ContactKind | null>(null);
  const reveal = useMutation({
    mutationFn: (kind: ContactKind) => api.reveal(listingId, kind),
    onSuccess: ({ kind, value }) => setRevealed((r) => ({ ...r, [kind]: value })),
  });

  const copy = async (kind: ContactKind, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      setTimeout(() => setCopied((c) => (c === kind ? null : c)), 1600);
    } catch {
      /* clipboard blocked: the value is on screen to select by hand */
    }
  };

  const available = ORDER.filter((k) => kinds.includes(k));
  if (!available.length) return null;

  return (
    <div className="contact-panel">
      {available.map((kind) => {
        const value = revealed[kind];
        if (value === undefined) {
          return (
            <button
              key={kind}
              type="button"
              className="btn btn-block"
              disabled={reveal.isPending && reveal.variables === kind}
              onClick={() => reveal.mutate(kind)}
            >
              <Icon name={ICON[kind]} size={18} /> {t(LABEL[kind])}
            </button>
          );
        }
        const external = kind === 'whatsapp' || kind === 'website';
        return (
          <div key={kind} className="contact-revealed">
            <div className="contact-value">
              <Icon name={ICON[kind]} size={18} />
              <span>{value}</span>
            </div>
            <div className="contact-actions">
              <a
                className="btn btn-primary"
                href={contactHref(kind, value)}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {t(ACTION[kind])}
              </a>
              <button type="button" className="btn" onClick={() => copy(kind, value)}>
                <Icon name={copied === kind ? 'check' : 'copy'} size={16} />
                {copied === kind ? t('common.copied') : t('common.copy')}
              </button>
            </div>
          </div>
        );
      })}
      {reveal.isError && (
        <p className="form-error" role="alert">
          {t('contact.error')}
        </p>
      )}
      <p className="small muted">{t('contact.note')}</p>
    </div>
  );
}
