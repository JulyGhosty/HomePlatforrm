import 'leaflet/dist/leaflet.css';
import { Circle, MapContainer, Marker, TileLayer } from 'react-leaflet';
import type { ListingDetail } from '../api/types';
import { pinIcon, TILE_ATTRIBUTION, TILE_URL, UNCERTAINTY_RADIUS_M, ZOOM_FOR } from '../lib/leaflet';

interface Props {
  location: ListingDetail['location'];
  /** Fill the available height (full-screen map) instead of the compact preview. */
  large?: boolean;
}

/**
 * One listing's position. An exact pin is a marker; anything vaguer is drawn as a
 * dashed circle around the centre it really knows, so the map never claims more
 * precision than the data has.
 */
export function LocationMap({ location, large = false }: Props) {
  const center: [number, number] = [location.lat, location.lng];
  const exact = location.confidence === 'exact';
  return (
    <MapContainer
      center={center}
      zoom={ZOOM_FOR[location.confidence]}
      scrollWheelZoom={large}
      dragging={large || !('ontouchstart' in window)}
      className={large ? 'map-box map-box-large' : 'map-box'}
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxZoom={19} />
      {exact ? (
        <Marker position={center} icon={pinIcon('exact')} keyboard={false} />
      ) : (
        <>
          <Circle
            center={center}
            radius={UNCERTAINTY_RADIUS_M[location.confidence as Exclude<typeof location.confidence, 'exact'>]}
            pathOptions={{ color: '#0f766e', weight: 2, dashArray: '6 6', fillColor: '#0f766e', fillOpacity: 0.12 }}
          />
          <Marker position={center} icon={pinIcon(location.confidence)} keyboard={false} />
        </>
      )}
    </MapContainer>
  );
}
