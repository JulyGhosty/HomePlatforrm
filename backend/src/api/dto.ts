import type { Locale } from './filters.js';

export type Operation = 'rent' | 'buy';
export type CoordSource = 'exact' | 'area' | 'city';

/**
 * What a pin may honestly claim, so the UI can word and draw it accordingly.
 *  - exact:       the property's own position (own coordinates, a street address, not shared by a crowd)
 *  - approximate: coordinates were supplied but cannot be trusted to the door
 *  - area_centre: the centre of the neighbourhood, not the property
 *  - city_centre: the centre of the city — the coarsest pin we show
 */
export type LocationConfidence = 'exact' | 'approximate' | 'area_centre' | 'city_centre';

export function locationConfidence(
  source: CoordSource,
  sharedBy: number,
  hasAddress: boolean,
): LocationConfidence {
  if (source === 'area') return 'area_centre';
  if (source === 'city') return 'city_centre';
  // Two units in one building may share a pin; three or more is a complex centroid.
  return sharedBy <= 2 && hasAddress ? 'exact' : 'approximate';
}

export interface PriceDto {
  amount: number;
  currency: string;
  period: 'month' | 'day' | 'total';
}

export interface AgencyDto {
  id: string;
  name: string;
  slug: string;
}

/** Shape of a row in the search results and on the home feed. */
export interface ListingCardDto {
  id: string;
  title: string;
  operation: Operation;
  rentTerm: string | null;
  propertyType: string;
  bedrooms: number | null;
  bathrooms: number | null;
  areaSqm: number | null;
  photoCount: number;
  price: PriceDto | null;
  location: {
    city: string;
    area: string;
    address: string | null;
    lat: number;
    lng: number;
    confidence: LocationConfidence;
  };
  coverUrl: string | null;
  agency: AgencyDto | null;
  daysListed: number;
  priceDropPct: number | null;
}

export const thumbUrl = (url: string): string => url.replace('/media/photos/', '/media/photos/thumbs/');

export const pick = <T>(locale: Locale, en: T, ru: T): T => (locale === 'ru' ? ru : en);
