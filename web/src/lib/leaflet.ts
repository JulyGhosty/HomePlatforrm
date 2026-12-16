import L from 'leaflet';
import type { LocationConfidence, PropertyType } from '../api/types';

/** Map tiles. OpenStreetMap's public servers are fine for local use; point this at your own provider for production. */
export const TILE_URL: string = import.meta.env.VITE_TILE_URL ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const TILE_ATTRIBUTION =
  import.meta.env.VITE_TILE_ATTRIBUTION ?? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/** How far a not-exact pin may be from the property, drawn as a circle instead of a pin. */
export const UNCERTAINTY_RADIUS_M: Record<Exclude<LocationConfidence, 'exact'>, number> = {
  approximate: 350,
  area_centre: 900,
  city_centre: 3500,
};

export const ZOOM_FOR: Record<LocationConfidence, number> = {
  exact: 16,
  approximate: 15,
  area_centre: 14,
  city_centre: 12,
};

/** The pin for a single property. */
export const pinIcon = (confidence: LocationConfidence) =>
  L.divIcon({
    className: `pin pin-${confidence === 'exact' ? 'exact' : 'soft'}`,
    html: '<span class="pin-dot"></span>',
    iconSize: [30, 38],
    iconAnchor: [15, 36],
  });

export type { PropertyType };
