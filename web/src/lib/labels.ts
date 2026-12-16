import type { ListingCard, PropertyType, RentTerm } from '../api/types';
import type { IconName } from '../components/Icon';
import type { TFunction } from '../i18n';
import { messages, type MessageKey } from '../i18n/messages';

export const propertyTypeLabel = (t: TFunction, type: PropertyType | string): string => {
  switch (type) {
    case 'apartment':
      return t('property.apartment');
    case 'house':
      return t('property.house');
    case 'commercial':
      return t('property.commercial');
    case 'land':
      return t('property.land');
    default:
      return type ? type[0]!.toUpperCase() + type.slice(1).replace(/_/g, ' ') : type;
  }
};

export const propertyTypeIcon = (type: PropertyType | string): IconName =>
  type === 'house' ? 'home' : type === 'commercial' ? 'shop' : 'building';

export const rentTermLabel = (t: TFunction, term: RentTerm): string => t(`rentTerm.${term}`);

/** "Studio", "1 bedroom", "3 bedrooms" — null when the listing carries no bedroom count. */
export function bedroomsLabel(t: TFunction, bedrooms: number | null): string | null {
  if (bedrooms === null) return null;
  return bedrooms === 0 ? t('bedrooms.studio') : t('bedrooms.count', { count: bedrooms });
}

export const placeLine = (l: ListingCard['location']): string => `${l.area}, ${l.city}`;

/** Name of a listing feature. A feature the UI has no wording for is shown humanised, not as a crash. */
export function featureLabel(t: TFunction, feature: string): string {
  const key = `feature.${feature}`;
  if (key in messages) return t(key as MessageKey);
  const words = feature.replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}
