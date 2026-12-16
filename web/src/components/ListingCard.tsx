import { Link } from 'react-router-dom';
import type { ListingCard as Card } from '../api/types';
import { useI18n } from '../i18n';
import { formatArea } from '../lib/format';
import { bedroomsLabel, placeLine, propertyTypeIcon, propertyTypeLabel } from '../lib/labels';
import { Icon } from './Icon';
import { PriceText } from './Price';

/** One listing in a results grid or feed. */
export function ListingCard({ listing: l, compact = false }: { listing: Card; compact?: boolean }) {
  const { t, locale } = useI18n();
  const beds = bedroomsLabel(t, l.bedrooms);
  const isNew = l.daysListed <= 3;

  return (
    <Link to={`/listings/${l.id}`} className={compact ? 'card card-compact' : 'card'} aria-label={l.title}>
      <div className="card-photo">
        {l.coverUrl ? (
          <img src={l.coverUrl} alt="" loading="lazy" decoding="async" />
        ) : (
          <div className="card-photo-empty">
            <Icon name="image" size={32} />
          </div>
        )}
        <div className="card-badges">
          {isNew && <span className="badge badge-new">{t('card.new')}</span>}
          {l.priceDropPct ? (
            <span className="badge badge-drop">
              <Icon name="trend-down" size={13} /> {l.priceDropPct}%
            </span>
          ) : null}
        </div>
        {l.photoCount > 1 && (
          <span className="card-count">
            <Icon name="image" size={13} /> {l.photoCount}
          </span>
        )}
      </div>

      <div className="card-body">
        <p className="card-price">
          <PriceText price={l.price} />
        </p>
        <h3 className="card-title">{l.title}</h3>
        <ul className="meta">
          <li>
            <Icon name={propertyTypeIcon(l.propertyType)} size={15} />
            {propertyTypeLabel(t, l.propertyType)}
          </li>
          {beds && (
            <li>
              <Icon name="bed" size={15} />
              {beds}
            </li>
          )}
          {l.bathrooms ? (
            <li>
              <Icon name="bath" size={15} />
              {l.bathrooms}
            </li>
          ) : null}
          {l.areaSqm ? (
            <li>
              <Icon name="area" size={15} />
              {formatArea(l.areaSqm, locale)}
            </li>
          ) : null}
        </ul>
        <p className="card-place">
          <Icon name="pin" size={14} />
          <span>{placeLine(l.location)}</span>
          {l.location.confidence === 'area_centre' || l.location.confidence === 'city_centre' ? (
            <span className="card-area-only">{t('card.area')}</span>
          ) : null}
        </p>
        <p className="card-agency">{l.agency ? l.agency.name : t('card.direct')}</p>
      </div>
    </Link>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="card card-skeleton" aria-hidden="true">
      <div className="card-photo" />
      <div className="card-body">
        <div className="sk sk-line sk-w40" />
        <div className="sk sk-line sk-w80" />
        <div className="sk sk-line sk-w60" />
      </div>
    </div>
  );
}
