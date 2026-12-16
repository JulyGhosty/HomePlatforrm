import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeListing, renderApp } from '../test-utils';
import { ListingCard } from './ListingCard';

describe('ListingCard', () => {
  it('shows price, title, facts, place and agency, and links to the listing', () => {
    renderApp(<ListingCard listing={makeListing()} />);
    expect(screen.getByText('€1,450 /mo')).toBeInTheDocument();
    expect(screen.getByText('Bright 2-bedroom apartment in Alfama')).toBeInTheDocument();
    expect(screen.getByText('2 bedrooms')).toBeInTheDocument();
    expect(screen.getByText('68.5 m²')).toBeInTheDocument();
    expect(screen.getByText('Alfama, Lisbon')).toBeInTheDocument();
    expect(screen.getByText('Tagus Realty')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/listings/11111111-1111-4111-8111-111111111111');
  });

  it('says "Price on request" and "Listed directly" when the data is missing', () => {
    renderApp(<ListingCard listing={makeListing({ price: null, agency: null })} />);
    expect(screen.getByText('Price on request')).toBeInTheDocument();
    expect(screen.getByText('Listed directly')).toBeInTheDocument();
  });

  it('labels a studio, and omits bathrooms and area it does not have', () => {
    renderApp(<ListingCard listing={makeListing({ bedrooms: 0, bathrooms: null, areaSqm: null })} />);
    expect(screen.getByText('Studio')).toBeInTheDocument();
    expect(screen.queryByText(/m²/)).not.toBeInTheDocument();
  });

  it('badges new listings and price cuts', () => {
    renderApp(<ListingCard listing={makeListing({ daysListed: 1, priceDropPct: 8 })} />);
    expect(screen.getByText('New')).toBeInTheDocument();
    expect(screen.getByText('8%')).toBeInTheDocument();
  });

  it('does not call an area-centre pin a place of its own', () => {
    renderApp(
      <ListingCard
        listing={makeListing({ location: { city: 'Lisbon', area: 'Baixa', address: null, lat: 1, lng: 1, confidence: 'area_centre' } })}
      />,
    );
    expect(screen.getByText('Area only')).toBeInTheDocument();
  });

  it('is written in Russian when the language is Russian', () => {
    renderApp(<ListingCard listing={makeListing({ bedrooms: 3 })} />, { locale: 'ru' });
    // ru-RU puts the currency after the amount and groups with non-breaking spaces.
    expect(screen.getByText((text) => text.replace(/\s/g, ' ') === '1 450 € /мес')).toBeInTheDocument();
    expect(screen.getByText('3 спальни')).toBeInTheDocument();
  });
});
