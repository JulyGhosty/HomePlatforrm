import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { ContactPanel } from '../components/ContactPanel';
import { Gallery } from '../components/Gallery';
import { Icon } from '../components/Icon';
import { LocationMap } from '../components/LocationMap';
import { PageHeader } from '../components/PageHeader';
import { PriceText } from '../components/Price';
import { PriceSparkline } from '../components/PriceSparkline';
import { PriceVerdict } from '../components/PriceVerdict';
import { Sheet } from '../components/Sheet';
import { EmptyState, ErrorState, Spinner } from '../components/States';
import { useListing, usePriceHistory } from '../hooks/queries';
import { useI18n } from '../i18n';
import { formatArea, formatPrice } from '../lib/format';
import { bedroomsLabel, featureLabel, propertyTypeIcon, propertyTypeLabel, rentTermLabel } from '../lib/labels';
import '../styles/detail.css';

export function ListingPage() {
  const { id } = useParams();
  const { t, locale } = useI18n();
  const listing = useListing(id);
  const history = usePriceHistory(id);
  const [contactOpen, setContactOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  if (listing.isPending) {
    return (
      <div className="page">
        <PageHeader title="" fallback="/search/results" />
        <Spinner />
      </div>
    );
  }
  if (listing.isError) {
    const gone = listing.error instanceof ApiError && listing.error.status === 404;
    return (
      <div className="page">
        <PageHeader title="" fallback="/search/results" />
        {gone ? (
          <EmptyState title={t('error.listingGone')}>
            <Link className="btn" to="/search/results">
              {t('results.title')}
            </Link>
          </EmptyState>
        ) : (
          <ErrorState error={listing.error} onRetry={() => listing.refetch()} />
        )}
      </div>
    );
  }

  const l = listing.data;
  const ctx = l.priceContext;
  const beds = bedroomsLabel(t, l.bedrooms);
  const events = history.data?.events ?? [];
  const approx = l.convertedPrices.map((p) => formatPrice(p, locale, t)).join(' · ');
  const confidenceNote = {
    exact: t('detail.exact'),
    approximate: t('detail.approximate'),
    area_centre: t('detail.areaCentre', { place: l.location.area }),
    city_centre: t('detail.cityCentre', { place: l.location.city }),
  }[l.location.confidence];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1600);
    } catch {
      /* ignore */
    }
  };

  const contact = <ContactPanel listingId={l.id} kinds={l.contactKinds} />;

  // The price, how it compares, and who is selling — shown inline on phones and in the side column on desktop.
  const buyBox = (
  <>
    <p className="buybox-price">
      <PriceText price={l.price} />
    </p>
    {approx && <p className="muted small">{t('detail.approxPrices', { prices: approx })}</p>}
    <p className="buybox-meta">
      {ctx.priceDropPct ? (
        <span className="badge badge-drop">
          <Icon name="trend-down" size={13} /> {ctx.priceDropPct}%
        </span>
      ) : null}
      <span className="muted small">
        <Icon name="clock" size={14} />{' '}
        {ctx.daysListed === 0 ? t('card.listedToday') : t('card.daysListed', { count: ctx.daysListed })}
      </span>
    </p>
    {ctx.fairPrice && <PriceVerdict fair={ctx.fairPrice} listing={l} />}
    <p className="buybox-agency small">
      <Icon name="building" size={15} /> {l.agency ? t('card.by', { name: l.agency.name }) : t('card.direct')}
    </p>
  </>
  );

  return (
    <div className="page detail">
      <PageHeader
        title={l.title}
        fallback="/search/results"
        actions={
          <button type="button" className="icon-btn" onClick={copyLink} aria-label={t('detail.share')} title={t('detail.share')}>
            <Icon name={linkCopied ? 'check' : 'copy'} />
          </button>
        }
      />

      <div className="detail-grid">
        <div className="detail-main">
          <Gallery media={l.media} title={l.title} />

          <header className="detail-head">
            <h2 className="detail-title">{l.title}</h2>
            <p className="detail-place">
              <Icon name="pin" size={16} />
              {l.location.address ? `${l.location.address} · ` : ''}
              {l.location.area}, {l.location.city}
            </p>
            <ul className="meta meta-lg">
              <li>
                <Icon name={propertyTypeIcon(l.propertyType)} size={17} />
                {propertyTypeLabel(t, l.propertyType)}
              </li>
              {beds && (
                <li>
                  <Icon name="bed" size={17} />
                  {beds}
                </li>
              )}
              {l.bathrooms ? (
                <li>
                  <Icon name="bath" size={17} />
                  {t('bathrooms.count', { count: l.bathrooms })}
                </li>
              ) : null}
              {l.areaSqm ? (
                <li>
                  <Icon name="area" size={17} />
                  {formatArea(l.areaSqm, locale)}
                </li>
              ) : null}
              {l.rentTerm && (
                <li>
                  <Icon name="key" size={17} />
                  {rentTermLabel(t, l.rentTerm)}
                </li>
              )}
            </ul>
          </header>

          {/* On phones the price box sits right under the facts. */}
          <section className="buybox buybox-inline" aria-label={t('filters.price')}>
            {buyBox}
          </section>

          {l.description && (
            <section className="detail-section">
              <h2>{t('detail.about')}</h2>
              <p className="detail-text">{l.description}</p>
            </section>
          )}

          {l.features.length > 0 && (
            <section className="detail-section">
              <h2>{t('detail.features')}</h2>
              <ul className="feature-list">
                {l.features.map((f) => (
                  <li key={f}>
                    <Icon name="check" size={16} />
                    {featureLabel(t, f)}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="detail-section">
            <h2>{t('detail.location')}</h2>
            <p className={`location-note location-${l.location.confidence}`}>
              <Icon name={l.location.confidence === 'exact' ? 'pin' : 'info'} size={16} />
              {confidenceNote}
            </p>
            <LocationMap location={l.location} />
            <Link className="btn btn-block" to={`/listings/${l.id}/map`}>
              <Icon name="map" size={18} /> {t('detail.showOnMap')}
            </Link>
          </section>

          {events.length >= 2 && (
            <section className="detail-section">
              <h2>{t('history.title')}</h2>
              <PriceSparkline events={events} />
            </section>
          )}
        </div>

        <aside className="detail-aside">
          <section className="buybox buybox-side">
            {buyBox}
            <div className="buybox-contact">{contact}</div>
          </section>
        </aside>
      </div>

      <div className="contact-bar">
        <div className="contact-bar-price">
          <PriceText price={l.price} />
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setContactOpen(true)}>
          {t('contact.cta')}
        </button>
      </div>
      <Sheet open={contactOpen} title={l.agency?.name ?? t('contact.title')} onClose={() => setContactOpen(false)}>
        {contact}
      </Sheet>
    </div>
  );
}
