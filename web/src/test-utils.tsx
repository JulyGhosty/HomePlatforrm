import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import type { ListingCard } from './api/types';
import { I18nProvider } from './i18n';
import { FiltersProvider } from './lib/FiltersContext';

/** Render with every provider the app has, English unless a locale is stored. */
export function renderApp(ui: ReactElement, { route = '/', locale = 'en' }: { route?: string; locale?: 'en' | 'ru' } = {}) {
  localStorage.setItem('hp.locale', locale);
  sessionStorage.clear();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <I18nProvider>
        <FiltersProvider>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </FiltersProvider>
      </I18nProvider>
    </QueryClientProvider>,
  );
}

export function makeListing(overrides: Partial<ListingCard> = {}): ListingCard {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Bright 2-bedroom apartment in Alfama',
    operation: 'rent',
    rentTerm: 'long_term',
    propertyType: 'apartment',
    bedrooms: 2,
    bathrooms: 1,
    areaSqm: 68.5,
    photoCount: 5,
    price: { amount: 1450, currency: 'EUR', period: 'month' },
    location: { city: 'Lisbon', area: 'Alfama', address: 'Rua A 1', lat: 38.7, lng: -9.1, confidence: 'exact' },
    coverUrl: '/media/photos/thumbs/apt-living-01.jpg',
    agency: { id: 'a', name: 'Tagus Realty', slug: 'tagus-realty' },
    daysListed: 12,
    priceDropPct: null,
    ...overrides,
  };
}
