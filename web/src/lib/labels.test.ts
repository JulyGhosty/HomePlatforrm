import { describe, expect, it } from 'vitest';
import { translate } from '../i18n';
import { bedroomsLabel, featureLabel, propertyTypeLabel } from './labels';

const t = (key: Parameters<typeof translate>[1], vars?: Record<string, string | number>) => translate('en', key, vars);

describe('labels', () => {
  it('names known features and humanises unknown ones instead of crashing', () => {
    expect(featureLabel(t, 'air_conditioning')).toBe('Air conditioning');
    expect(featureLabel(t, 'heated_floors')).toBe('Heated floors');
  });

  it('names bedrooms, with zero meaning a studio and null meaning unknown', () => {
    expect(bedroomsLabel(t, 0)).toBe('Studio');
    expect(bedroomsLabel(t, 1)).toBe('1 bedroom');
    expect(bedroomsLabel(t, 3)).toBe('3 bedrooms');
    expect(bedroomsLabel(t, null)).toBeNull();
  });

  it('shows an unrecognised property type visibly rather than hiding it', () => {
    expect(propertyTypeLabel(t, 'apartment')).toBe('Apartment');
    expect(propertyTypeLabel(t, 'beach_hut')).toBe('Beach hut');
  });
});
