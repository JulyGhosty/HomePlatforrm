import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { api, ApiError } from '../api/client';
import type { GuideTopic } from '../api/types';
import { useI18n } from '../i18n';
import type { Filters } from '../lib/filters';

/** Cities, neighbourhoods and currencies. Rarely changes, so it is cached for the session. */
export function useConfig() {
  const { locale } = useI18n();
  return useQuery({
    queryKey: ['config', locale],
    queryFn: () => api.config(locale),
    staleTime: Infinity,
  });
}

/** Paged search results; `fetchNextPage` appends the next page. */
export function useListingSearch(filters: Filters, pageSize = 20) {
  const { locale } = useI18n();
  return useInfiniteQuery({
    queryKey: ['search', filters, locale, pageSize],
    queryFn: ({ pageParam }) => api.search(filters, locale, pageParam, pageSize),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
  });
}

/** Just the number of matches, for the "Show N listings" button. */
export function useMatchCount(filters: Filters) {
  const { locale } = useI18n();
  return useQuery({
    queryKey: ['count', filters, locale],
    queryFn: async () => (await api.search(filters, locale, 1, 1)).total,
    placeholderData: (previous) => previous,
  });
}

/** A short, fixed query used by the home feed. */
export function useFeed(changes: Partial<Filters>, size: number) {
  const { locale } = useI18n();
  const filters: Filters = { bedrooms: [], currency: 'EUR', areas: [], sort: 'newest', ...changes };
  return useQuery({
    queryKey: ['feed', filters, locale, size],
    queryFn: () => api.search(filters, locale, 1, size),
  });
}

export function useListing(id: string | undefined) {
  const { locale } = useI18n();
  return useQuery({
    queryKey: ['listing', id, locale],
    queryFn: () => api.listing(id!, locale),
    enabled: !!id,
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 1,
  });
}

/** Fetched separately so the page never waits on it. */
export function usePriceHistory(id: string | undefined) {
  return useQuery({
    queryKey: ['history', id],
    queryFn: () => api.history(id!),
    enabled: !!id,
  });
}

export interface Viewport {
  /** [minLng, minLat, maxLng, maxLat] */
  bbox: [number, number, number, number];
  zoom: number;
}

/** Markers and clusters for the visible part of the map, under the current filters. */
export function useMapData(filters: Filters, view: Viewport | null) {
  // Rounded so a one-pixel drag does not count as a new question.
  const key = view && { bbox: view.bbox.map((n) => Math.round(n * 1000) / 1000), zoom: Math.round(view.zoom) };
  return useQuery({
    queryKey: ['map', filters, key],
    queryFn: () => api.map(filters, view!.bbox, view!.zoom),
    enabled: !!view,
    placeholderData: keepPreviousData,
  });
}

export function useListingsByIds(ids: string[]) {
  const { locale } = useI18n();
  return useQuery({
    queryKey: ['by-ids', ids, locale],
    queryFn: () => api.byIds(ids, locale),
    enabled: ids.length > 0,
  });
}

export function useGuides(topic?: GuideTopic) {
  const { locale } = useI18n();
  return useQuery({
    queryKey: ['guides', topic ?? 'all', locale],
    queryFn: async () => (await api.guides(locale, topic)).guides,
    staleTime: Infinity,
  });
}

export function useGuide(id: string | undefined) {
  const { locale } = useI18n();
  return useQuery({
    queryKey: ['guide', id, locale],
    queryFn: () => api.guide(id!, locale),
    enabled: !!id,
    staleTime: Infinity,
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 1,
  });
}
