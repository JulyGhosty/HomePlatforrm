// Shapes returned by the HomePlatform API (see backend/src/api).

export type Operation = 'rent' | 'buy';
export type RentTerm = 'long_term' | 'short_term' | 'daily';
export type PropertyType = 'apartment' | 'house' | 'commercial' | 'land';
export type PricePeriod = 'month' | 'day' | 'total';
export type Currency = 'EUR' | 'USD' | 'GBP';
export type Sort = 'relevance' | 'newest' | 'price_asc' | 'price_desc' | 'reduced';

/** What a map pin may honestly claim; drives both its drawing and the wording beside it. */
export type LocationConfidence = 'exact' | 'approximate' | 'area_centre' | 'city_centre';

export interface Price {
  amount: number;
  currency: string;
  period: PricePeriod;
}

export interface Agency {
  id: string;
  name: string;
  slug: string;
}

export interface ListingCard {
  id: string;
  title: string;
  operation: Operation;
  rentTerm: RentTerm | null;
  propertyType: PropertyType;
  bedrooms: number | null;
  bathrooms: number | null;
  areaSqm: number | null;
  photoCount: number;
  price: Price | null;
  location: {
    city: string;
    area: string;
    address: string | null;
    lat: number;
    lng: number;
    confidence: LocationConfidence;
  };
  coverUrl: string | null;
  agency: Agency | null;
  daysListed: number;
  priceDropPct: number | null;
}

export interface SearchResponse {
  items: ListingCard[];
  page: number;
  pageSize: number;
  total: number;
}

export type Verdict = 'below' | 'fair' | 'above' | 'high';

export interface FairPrice {
  verdict: Verdict;
  deltaPct: number;
  medianEurPerSqm: number;
  thisEurPerSqm: number;
  sampleSize: number;
  basisLevel: 'area' | 'city';
}

export interface ListingMedia {
  url: string;
  thumbUrl: string;
  sortOrder: number;
}

export type ContactKind = 'phone' | 'email' | 'whatsapp' | 'website';

export interface ListingDetail {
  id: string;
  title: string;
  description: string | null;
  operation: Operation;
  rentTerm: RentTerm | null;
  propertyType: PropertyType;
  bedrooms: number | null;
  bathrooms: number | null;
  areaSqm: number | null;
  features: string[];
  price: Price | null;
  convertedPrices: Price[];
  location: {
    city: string;
    citySlug: string;
    area: string;
    areaSlug: string;
    address: string | null;
    lat: number;
    lng: number;
    confidence: LocationConfidence;
  };
  media: ListingMedia[];
  agency: Agency | null;
  contactKinds: ContactKind[];
  priceContext: {
    daysListed: number;
    priceDropPct: number | null;
    fairPrice: FairPrice | null;
  };
}

export interface PriceEvent {
  kind: 'first_seen' | 'price_change' | 'relisted';
  observedAt: string;
  amount: number;
  currency: string;
  period: PricePeriod;
  priceEurNorm: number;
}

export interface MapMarker {
  listingId: string;
  lat: number;
  lng: number;
  propertyType: PropertyType;
  price: Price | null;
  precise: boolean;
}

export interface MapGroup {
  kind: 'cluster' | 'stack';
  lat: number;
  lng: number;
  count: number;
  minPriceEur: number | null;
  bounds: [number, number, number, number];
  listingIds?: string[];
}

export interface MapResponse {
  total: number;
  truncated: boolean;
  markers: MapMarker[];
  groups: MapGroup[];
}

export interface CityRef {
  slug: string;
  name: string;
  nameEn: string;
  nameRu: string;
  lat: number;
  lng: number;
  listings: number;
}

export interface AreaRef extends CityRef {
  citySlug: string;
}

export interface AppConfig {
  cities: CityRef[];
  areas: AreaRef[];
  currencies: { code: Currency; eurPerUnit: number }[];
}

export type GuideTopic = 'rent' | 'buy';
export type GuideCategory = 'overview' | 'advice' | 'checklist' | 'warning' | 'howto' | 'reference';

export interface GuideSummary {
  id: string;
  topic: GuideTopic;
  category: GuideCategory;
  featured: boolean;
  readMinutes: number;
  title: string;
  summary: string;
}

export type GuideBlock =
  | { type: 'p' | 'h'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'callout'; tone: 'tip' | 'warn'; text: string };

export interface Guide extends GuideSummary {
  body: GuideBlock[];
}
