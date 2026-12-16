import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { EMPTY_FILTERS, type Filters } from './filters';

const STORAGE_KEY = 'hp.filters';

function read(): Filters {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? { ...EMPTY_FILTERS, ...(JSON.parse(raw) as Partial<Filters>) } : EMPTY_FILTERS;
  } catch {
    return EMPTY_FILTERS;
  }
}

interface FiltersValue {
  filters: Filters;
  /** Replace some filters, keeping the rest. */
  patch: (changes: Partial<Filters>) => void;
  /** Replace the whole set. */
  set: (next: Filters) => void;
  clear: () => void;
}
const FiltersContext = createContext<FiltersValue | null>(null);

/**
 * The current search filters, shared by Search, Results, Map and the assistant,
 * so what you set on one screen is what the next one shows. Survives a reload
 * (per tab) but not a new session.
 */
export function FiltersProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<Filters>(read);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
    } catch {
      /* ignore */
    }
  }, [filters]);

  const patch = useCallback((changes: Partial<Filters>) => {
    setFilters((f) => {
      const next = { ...f, ...changes };
      // A rent term only means something for rentals (mirrors the database check).
      if (next.operation === 'buy') next.rentTerm = undefined;
      return next;
    });
  }, []);
  const set = useCallback((next: Filters) => setFilters(next), []);
  const clear = useCallback(() => setFilters((f) => ({ ...EMPTY_FILTERS, sort: f.sort })), []);

  const value = useMemo(() => ({ filters, patch, set, clear }), [filters, patch, set, clear]);
  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>;
}

export function useFilters(): FiltersValue {
  const ctx = useContext(FiltersContext);
  if (!ctx) throw new Error('useFilters must be used inside <FiltersProvider>');
  return ctx;
}
