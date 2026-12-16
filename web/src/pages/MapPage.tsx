import 'leaflet/dist/leaflet.css';
import type { Map as LeafletMap } from 'leaflet';
import L from 'leaflet';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, ZoomControl, useMap, useMapEvents } from 'react-leaflet';
import { ActiveFilters } from '../components/ActiveFilters';
import { FilterControls } from '../components/FilterControls';
import { Icon } from '../components/Icon';
import { ListingCard } from '../components/ListingCard';
import { Sheet } from '../components/Sheet';
import { Spinner } from '../components/States';
import { useConfig, useListingsByIds, useMapData, type Viewport } from '../hooks/queries';
import { useDebounced } from '../hooks/useDebounced';
import { useI18n } from '../i18n';
import { activeFilterCount } from '../lib/filters';
import { useFilters } from '../lib/FiltersContext';
import { formatPinPrice } from '../lib/format';
import { groupIcon, pricePillIcon, TILE_ATTRIBUTION, TILE_URL } from '../lib/leaflet';
import '../styles/map.css';

const VIEW_KEY = 'hp.mapview';
const DEFAULT_ZOOM = 12;

interface SavedView {
  center: [number, number];
  zoom: number;
}

function readView(): SavedView | null {
  try {
    const raw = sessionStorage.getItem(VIEW_KEY);
    return raw ? (JSON.parse(raw) as SavedView) : null;
  } catch {
    return null;
  }
}

const viewportOf = (map: LeafletMap): Viewport => {
  // A little beyond the edge, so a small pan does not leave a gap before the next load.
  const b = map.getBounds().pad(0.1);
  return { bbox: [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()], zoom: map.getZoom() };
};

/** Reports the visible area, and remembers it so coming back to the tab returns to the same place. */
function ViewportWatcher({ onChange, onBackgroundClick }: { onChange: (v: Viewport) => void; onBackgroundClick: () => void }) {
  const map = useMapEvents({
    moveend: () => {
      onChange(viewportOf(map));
      try {
        const c = map.getCenter();
        sessionStorage.setItem(VIEW_KEY, JSON.stringify({ center: [c.lat, c.lng], zoom: map.getZoom() } satisfies SavedView));
      } catch {
        /* ignore */
      }
    },
    click: onBackgroundClick,
  });
  useEffect(() => onChange(viewportOf(map)), [map, onChange]);
  return null;
}

/** Moves the map when the city or neighbourhood filter changes, not on first render. */
function FollowFilters() {
  const map = useMap();
  const { filters } = useFilters();
  const { data: config } = useConfig();
  const first = useRef(true);
  const key = `${filters.city ?? ''}|${filters.areas.join(',')}`;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!config) return;
    const areas = config.areas.filter((a) => filters.areas.includes(a.slug));
    if (areas.length) {
      map.fitBounds(L.latLngBounds(areas.map((a) => [a.lat, a.lng] as [number, number])), { padding: [60, 60], maxZoom: 15 });
    } else if (filters.city) {
      const city = config.cities.find((c) => c.slug === filters.city);
      if (city) map.flyTo([city.lat, city.lng], DEFAULT_ZOOM);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}

export function MapPage() {
  const { t, locale } = useI18n();
  const { filters, clear } = useFilters();
  const { data: config } = useConfig();
  const [view, setView] = useState<Viewport | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [stack, setStack] = useState<string[] | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const mapRef = useRef<LeafletMap | null>(null);

  const map = useMapData(filters, useDebounced(view, 350));
  const preview = useListingsByIds(selected ? [selected] : []);
  const stacked = useListingsByIds(stack ?? []);

  // Start where the user left off, else on the city with the most listings.
  const start = useMemo<SavedView | null>(() => {
    const saved = readView();
    if (saved) return saved;
    const city = config?.cities[0];
    return city ? { center: [city.lat, city.lng], zoom: DEFAULT_ZOOM } : null;
  }, [config]);

  const data = map.data;
  const markers = useMemo(
    () =>
      (data?.markers ?? []).map((m) => ({
        m,
        icon: pricePillIcon(m.price ? formatPinPrice(m.price, locale) : '—', { precise: m.precise, selected: m.listingId === selected }),
      })),
    [data, locale, selected],
  );
  const groups = useMemo(() => (data?.groups ?? []).map((g) => ({ g, icon: groupIcon(g.count, g.kind) })), [data]);

  if (!start) return <Spinner />;
  const count = activeFilterCount(filters);

  return (
    <div className="map-page">
      <div className="map-toolbar">
        <ActiveFilters />
        <button type="button" className="btn btn-sm map-filter-btn" onClick={() => setSheetOpen(true)}>
          <Icon name="filter" size={16} />
          {t('filters.button')}
          {count > 0 && <span className="count-dot">{count}</span>}
        </button>
      </div>

      <MapContainer
        center={start.center}
        zoom={start.zoom}
        zoomControl={false}
        className="map-canvas"
        ref={(m) => {
          mapRef.current = m;
        }}
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={19} />
        <ZoomControl position="topright" />
        <ViewportWatcher onChange={setView} onBackgroundClick={() => setSelected(null)} />
        <FollowFilters />

        {groups.map(({ g, icon }) => (
          <Marker
            key={`g${g.lat},${g.lng},${g.count}`}
            position={[g.lat, g.lng]}
            icon={icon}
            keyboard={false}
            title={t(g.kind === 'stack' ? 'map.stack' : 'map.cluster', { count: g.count })}
            eventHandlers={{
              click: () => {
                if (g.kind === 'stack' && g.listingIds) {
                  setSelected(null);
                  setStack(g.listingIds);
                } else {
                  mapRef.current?.fitBounds(
                    [
                      [g.bounds[1], g.bounds[0]],
                      [g.bounds[3], g.bounds[2]],
                    ],
                    { padding: [50, 50], maxZoom: 17 },
                  );
                }
              },
            }}
          />
        ))}
        {markers.map(({ m, icon }) => (
          <Marker
            key={m.listingId}
            position={[m.lat, m.lng]}
            icon={icon}
            keyboard={false}
            zIndexOffset={m.listingId === selected ? 1000 : 0}
            eventHandlers={{
              click: (e) => {
                L.DomEvent.stopPropagation(e);
                setSelected(m.listingId);
              },
            }}
          />
        ))}
      </MapContainer>

      <div className="map-status" aria-live="polite">
        {data && (data.total === 0 ? t('map.empty') : t('map.inView', { count: data.total }))}
        {data?.truncated && ` · ${t('map.truncated')}`}
      </div>
      <p className="map-legend">{t('map.legend')}</p>

      {selected && preview.data?.items[0] && (
        <div className="map-preview">
          <button type="button" className="icon-btn map-preview-close" onClick={() => setSelected(null)} aria-label={t('map.closePreview')}>
            <Icon name="close" size={18} />
          </button>
          <ListingCard listing={preview.data.items[0]} compact />
        </div>
      )}

      <Sheet open={sheetOpen} title={t('filters.title')} onClose={() => setSheetOpen(false)}
        footer={
          <div className="sheet-actions">
            <button type="button" className="btn" onClick={clear}>
              {t('search.clear')}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setSheetOpen(false)}>
              {t('common.done')}
            </button>
          </div>
        }
      >
        <FilterControls />
      </Sheet>

      <Sheet open={stack !== null} title={t('map.stackTitle', { count: stack?.length ?? 0 })} onClose={() => setStack(null)}>
        <p className="muted small stack-hint">{t('map.stackHint')}</p>
        {stacked.isPending ? (
          <Spinner />
        ) : (
          <div className="stack-list">
            {stacked.data?.items.map((l) => <ListingCard key={l.id} listing={l} compact />)}
          </div>
        )}
      </Sheet>
    </div>
  );
}
