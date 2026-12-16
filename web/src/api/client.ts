import { toQueryParams, type Filters } from '../lib/filters';
import type {
  AppConfig,
  ContactKind,
  Guide,
  GuideSummary,
  GuideTopic,
  ListingDetail,
  MapResponse,
  PriceEvent,
  SearchResponse,
} from './types';

export type Locale = 'en' | 'ru';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { ...init, headers: { Accept: 'application/json', ...init?.headers } });
  } catch {
    throw new ApiError(0, 'network');
  }
  if (!res.ok) {
    let message = res.statusText;
    try {
      message = ((await res.json()) as { error?: string }).error ?? message;
    } catch {
      /* body was not JSON */
    }
    throw new ApiError(res.status, message);
  }
  return (await res.json()) as T;
}

export const api = {
  config: (locale: Locale) => request<AppConfig>(`/api/config?locale=${locale}`),

  search: (filters: Filters, locale: Locale, page: number, pageSize = 20) =>
    request<SearchResponse>(
      `/api/listings/search?${toQueryParams(filters, { locale, page, page_size: pageSize })}`,
    ),

  /** Specific listings, for opening a map pin or a stack of pins. */
  byIds: (ids: string[], locale: Locale) =>
    request<SearchResponse>(`/api/listings/search?ids=${ids.join(',')}&page_size=50&locale=${locale}`),

  map: (filters: Filters, bbox: [number, number, number, number], zoom: number) =>
    request<MapResponse>(
      `/api/listings/map?${toQueryParams({ ...filters, sort: 'relevance' }, {
        bbox: bbox.map((n) => n.toFixed(5)).join(','),
        zoom: Math.round(zoom),
      })}`,
    ),

  listing: (id: string, locale: Locale) => request<ListingDetail>(`/api/listings/${id}?locale=${locale}`),

  history: (id: string) => request<{ events: PriceEvent[] }>(`/api/listings/${id}/history`),

  reveal: (id: string, kind: ContactKind) =>
    request<{ kind: ContactKind; value: string }>(`/api/listings/${id}/contacts/${kind}`, { method: 'POST' }),

  guides: (locale: Locale, topic?: GuideTopic) =>
    request<{ guides: GuideSummary[] }>(`/api/guides?locale=${locale}${topic ? `&topic=${topic}` : ''}`),

  guide: (id: string, locale: Locale) => request<Guide>(`/api/guides/${id}?locale=${locale}`),
};
