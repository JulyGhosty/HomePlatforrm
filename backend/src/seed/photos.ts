/**
 * Stock photographs shipped in `backend/assets/photos` (see CREDITS.md there),
 * grouped by what they show. File names are `<category>-NN.jpg`.
 */
const set = (category: string, count: number): string[] =>
  Array.from({ length: count }, (_, i) => `${category}-${String(i + 1).padStart(2, '0')}.jpg`);

export const PHOTOS = {
  aptLiving: set('apt-living', 12),
  aptBedroom: set('apt-bedroom', 3),
  aptExterior: set('apt-exterior', 4),
  kitchen: set('kitchen', 3),
  bathroom: set('bathroom', 1),
  houseExterior: set('house-exterior', 10),
  houseInterior: set('house-interior', 3),
  office: set('office', 3),
  retail: set('retail', 4),
  food: set('food', 3),
  warehouse: set('warehouse', 2),
} as const;

export type PhotoCategory = keyof typeof PHOTOS;

/** Public URL the API serves a photo under. */
export const photoUrl = (file: string) => `/media/photos/${file}`;
