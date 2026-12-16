import { useState } from 'react';
import type { FairPrice, ListingDetail } from '../api/types';
import { useI18n } from '../i18n';
import { formatNumber } from '../lib/format';
import { Icon } from './Icon';

/**
 * "Fair price" badge with a plain-language explanation. A wrong badge is worse
 * than none, so the API only sends a verdict when there are enough peers.
 */
export function PriceVerdict({ fair, listing }: { fair: FairPrice; listing: ListingDetail }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const place = fair.basisLevel === 'area' ? listing.location.area : listing.location.city;
  const pct = Math.abs(fair.deltaPct);
  const perSqm = (n: number) =>
    t(listing.operation === 'rent' ? 'verdict.perSqmMonth' : 'verdict.perSqm', { value: `€${formatNumber(n, locale)}` });
  const max = Math.max(fair.thisEurPerSqm, fair.medianEurPerSqm);
  const tone = fair.verdict === 'below' || fair.verdict === 'fair' ? 'good' : fair.verdict === 'above' ? 'warn' : 'bad';

  return (
    <div className={`verdict verdict-${tone}`}>
      <div className="verdict-head">
        <Icon name={fair.verdict === 'below' ? 'trend-down' : 'info'} size={18} />
        <strong>{t(`verdict.${fair.verdict}`, { pct, place })}</strong>
      </div>
      <p className="verdict-tagline">{t(`verdict.tagline.${fair.verdict}`)}</p>
      <button type="button" className="link-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {t('verdict.how')}
      </button>
      {open && (
        <div className="verdict-detail">
          <p className="small muted">{t('verdict.body', { count: fair.sampleSize, place })}</p>
          <div className="compare">
            <div className="compare-row">
              <span>{t('verdict.thisListing')}</span>
              <div className="compare-bar">
                <span style={{ width: `${(fair.thisEurPerSqm / max) * 100}%` }} className="compare-fill compare-this" />
              </div>
              <span className="compare-value">{perSqm(fair.thisEurPerSqm)}</span>
            </div>
            <div className="compare-row">
              <span>{t('verdict.median')}</span>
              <div className="compare-bar">
                <span style={{ width: `${(fair.medianEurPerSqm / max) * 100}%` }} className="compare-fill compare-median" />
              </div>
              <span className="compare-value">{perSqm(fair.medianEurPerSqm)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
