import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { api, ApiError } from '../api/client';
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
