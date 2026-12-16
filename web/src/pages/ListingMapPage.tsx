import { useParams } from 'react-router-dom';
import { LocationMap } from '../components/LocationMap';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, Spinner } from '../components/States';
import { useListing } from '../hooks/queries';
import { useT } from '../i18n';
import '../styles/detail.css';

/** One listing's pin, full screen. Back returns to the listing rather than to the Map tab. */
export function ListingMapPage() {
  const { id } = useParams();
  const t = useT();
  const listing = useListing(id);
  return (
    <div className="page-fill">
      <div className="page-fill-head">
        <PageHeader title={listing.data?.title ?? t('detail.mapTitle')} fallback={id ? `/listings/${id}` : '/'} />
      </div>
      {listing.isPending && <Spinner />}
      {listing.isError && <ErrorState error={listing.error} onRetry={() => listing.refetch()} />}
      {listing.isSuccess && <LocationMap location={listing.data.location} large />}
    </div>
  );
}
