/** Reference data for the demo catalogue: places, agencies, currencies, streets. */

export const CURRENCY_RATES = {
  EUR: 1,
  USD: 0.93,
  GBP: 1.17,
} as const;
export type Currency = keyof typeof CURRENCY_RATES;

export interface CitySeed {
  slug: string;
  nameEn: string;
  nameRu: string;
  lat: number;
  lng: number;
}

export interface AreaSeed {
  slug: string;
  city: string; // city slug
  nameEn: string;
  nameRu: string;
  lat: number;
  lng: number;
  /** Price level relative to the city's base (1 = typical). */
  level: number;
  /** Relative share of the catalogue. */
  weight: number;
}

export const CITIES: CitySeed[] = [
  { slug: 'lisbon', nameEn: 'Lisbon', nameRu: 'Лиссабон', lat: 38.7223, lng: -9.1393 },
  { slug: 'porto', nameEn: 'Porto', nameRu: 'Порту', lat: 41.1496, lng: -8.611 },
  { slug: 'cascais', nameEn: 'Cascais', nameRu: 'Кашкайш', lat: 38.6979, lng: -9.4215 },
];

/** City-level price base, EUR per m² (before the area level is applied). */
export const CITY_LEVEL: Record<string, number> = { lisbon: 1, porto: 0.72, cascais: 1.1 };

export const AREAS: AreaSeed[] = [
  // Lisbon
  { slug: 'alfama', city: 'lisbon', nameEn: 'Alfama', nameRu: 'Алфама', lat: 38.711, lng: -9.129, level: 1.1, weight: 6 },
  { slug: 'baixa', city: 'lisbon', nameEn: 'Baixa', nameRu: 'Байша', lat: 38.7106, lng: -9.1394, level: 1.2, weight: 6 },
  { slug: 'chiado', city: 'lisbon', nameEn: 'Chiado', nameRu: 'Шиаду', lat: 38.7105, lng: -9.142, level: 1.35, weight: 5 },
  { slug: 'principe-real', city: 'lisbon', nameEn: 'Príncipe Real', nameRu: 'Принсипи-Реал', lat: 38.716, lng: -9.15, level: 1.4, weight: 5 },
  { slug: 'campo-de-ourique', city: 'lisbon', nameEn: 'Campo de Ourique', nameRu: 'Кампу-де-Оурике', lat: 38.7172, lng: -9.167, level: 1.15, weight: 6 },
  { slug: 'estrela', city: 'lisbon', nameEn: 'Estrela', nameRu: 'Эштрела', lat: 38.713, lng: -9.16, level: 1.25, weight: 5 },
  { slug: 'alvalade', city: 'lisbon', nameEn: 'Alvalade', nameRu: 'Алваладе', lat: 38.7545, lng: -9.145, level: 0.95, weight: 6 },
  { slug: 'avenidas-novas', city: 'lisbon', nameEn: 'Avenidas Novas', nameRu: 'Авенидаш-Новаш', lat: 38.7365, lng: -9.147, level: 1.0, weight: 7 },
  { slug: 'arroios', city: 'lisbon', nameEn: 'Arroios', nameRu: 'Арройуш', lat: 38.729, lng: -9.134, level: 0.85, weight: 6 },
  { slug: 'parque-das-nacoes', city: 'lisbon', nameEn: 'Parque das Nações', nameRu: 'Парки-дас-Насойнш', lat: 38.768, lng: -9.095, level: 1.05, weight: 6 },
  { slug: 'belem', city: 'lisbon', nameEn: 'Belém', nameRu: 'Белен', lat: 38.697, lng: -9.206, level: 1.1, weight: 4 },
  { slug: 'benfica', city: 'lisbon', nameEn: 'Benfica', nameRu: 'Бенфика', lat: 38.75, lng: -9.2, level: 0.75, weight: 4 },
  // Porto
  { slug: 'ribeira', city: 'porto', nameEn: 'Ribeira', nameRu: 'Рибейра', lat: 41.1407, lng: -8.611, level: 1.2, weight: 4 },
  { slug: 'foz-do-douro', city: 'porto', nameEn: 'Foz do Douro', nameRu: 'Фош-ду-Дору', lat: 41.153, lng: -8.676, level: 1.4, weight: 4 },
  { slug: 'boavista', city: 'porto', nameEn: 'Boavista', nameRu: 'Боависта', lat: 41.158, lng: -8.643, level: 1.15, weight: 5 },
  { slug: 'cedofeita', city: 'porto', nameEn: 'Cedofeita', nameRu: 'Седофейта', lat: 41.156, lng: -8.62, level: 1.0, weight: 5 },
  { slug: 'bonfim', city: 'porto', nameEn: 'Bonfim', nameRu: 'Бонфим', lat: 41.149, lng: -8.595, level: 0.8, weight: 4 },
  // Cascais
  { slug: 'cascais-centre', city: 'cascais', nameEn: 'Cascais Centre', nameRu: 'Центр Кашкайша', lat: 38.697, lng: -9.4215, level: 1.15, weight: 4 },
  { slug: 'estoril', city: 'cascais', nameEn: 'Estoril', nameRu: 'Эшторил', lat: 38.7058, lng: -9.398, level: 1.05, weight: 4 },
  { slug: 'carcavelos', city: 'cascais', nameEn: 'Carcavelos', nameRu: 'Каркавелуш', lat: 38.687, lng: -9.337, level: 0.9, weight: 3 },
];

export interface AgencySeed {
  slug: string;
  name: string;
}

/** Entirely fictional agencies. Their contact details use the reserved `.example` domain. */
export const AGENCIES: AgencySeed[] = [
  { slug: 'tagus-realty', name: 'Tagus Realty' },
  { slug: 'blue-tile-homes', name: 'Blue Tile Homes' },
  { slug: 'atlantic-key', name: 'Atlantic Key Estates' },
  { slug: 'riverside-lettings', name: 'Riverside Lettings' },
  { slug: 'oporto-living', name: 'Oporto Living' },
  { slug: 'costa-prime', name: 'Costa Prime Properties' },
  { slug: 'cedar-and-stone', name: 'Cedar & Stone Agents' },
  { slug: 'lumen-spaces', name: 'Lumen Commercial Spaces' },
];

export const STREETS: Record<string, string[]> = {
  lisbon: [
    'Rua das Flores', 'Rua do Século', 'Travessa do Carmo', 'Avenida da Liberdade', 'Rua da Prata',
    'Rua dos Fanqueiros', 'Largo do Chafariz', 'Rua Augusta', 'Avenida de Roma', 'Rua Saraiva de Carvalho',
    'Rua Ferreira Borges', 'Avenida Duque de Ávila', 'Rua de São Bento', 'Alameda dos Oceanos',
  ],
  porto: [
    'Rua de Santa Catarina', 'Rua das Flores', 'Rua do Almada', 'Avenida da Boavista', 'Rua de Cedofeita',
    'Rua Miguel Bombarda', 'Rua de Sá da Bandeira', 'Rua do Bonfim', 'Avenida do Brasil',
  ],
  cascais: [
    'Avenida Marginal', 'Rua Frederico Arouca', 'Rua da Palmeira', 'Avenida Sá Carneiro',
    'Travessa do Poço Novo', 'Rua Visconde da Luz', 'Avenida Marechal Carmona',
  ],
};
