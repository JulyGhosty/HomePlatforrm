import type { Rng } from './rng.js';

export type PropertyType = 'apartment' | 'house' | 'commercial';
export type CommercialKind = 'office' | 'shop' | 'restaurant' | 'warehouse';
export type Operation = 'rent' | 'buy';

export interface TextContext {
  propertyType: PropertyType;
  commercialKind?: CommercialKind;
  operation: Operation;
  bedrooms: number | null;
  areaSqm: number;
  areaNameEn: string;
  areaNameRu: string;
  cityNameEn: string;
  cityNameRu: string;
  features: string[];
}

/** Feature keys per property type, with the wording used in descriptions. */
export const FEATURES = {
  apartment: ['balcony', 'elevator', 'parking', 'furnished', 'air_conditioning', 'terrace', 'pets_allowed', 'river_view', 'renovated', 'storage', 'concierge'],
  house: ['garden', 'pool', 'garage', 'fireplace', 'solar_panels', 'barbecue', 'terrace', 'air_conditioning', 'furnished', 'pets_allowed', 'sea_view'],
  commercial: ['street_front', 'loading_dock', 'parking', 'open_space', 'shop_window', 'air_conditioning', 'kitchen_equipped', 'alarm', 'elevator'],
} as const;

const PHRASE_EN: Record<string, string> = {
  balcony: 'a sunny balcony',
  elevator: 'an elevator in the building',
  parking: 'a parking space',
  furnished: 'modern furnishings',
  air_conditioning: 'air conditioning',
  terrace: 'a private terrace',
  pets_allowed: 'pet-friendly rules',
  river_view: 'views over the river',
  renovated: 'a recent full renovation',
  storage: 'a private storage room',
  concierge: 'a concierge service',
  garden: 'a landscaped garden',
  pool: 'a private swimming pool',
  garage: 'a garage',
  fireplace: 'a fireplace',
  solar_panels: 'solar panels',
  barbecue: 'a barbecue area',
  sea_view: 'sea views',
  street_front: 'direct street frontage',
  loading_dock: 'a loading dock',
  open_space: 'a flexible open-plan layout',
  shop_window: 'large shop windows',
  kitchen_equipped: 'a fully equipped kitchen',
  alarm: 'a monitored alarm system',
};

const PHRASE_RU: Record<string, string> = {
  balcony: 'солнечный балкон',
  elevator: 'лифт в доме',
  parking: 'парковочное место',
  furnished: 'современная мебель',
  air_conditioning: 'кондиционер',
  terrace: 'собственная терраса',
  pets_allowed: 'можно с животными',
  river_view: 'вид на реку',
  renovated: 'свежий капитальный ремонт',
  storage: 'отдельная кладовая',
  concierge: 'консьерж',
  garden: 'ухоженный сад',
  pool: 'собственный бассейн',
  garage: 'гараж',
  fireplace: 'камин',
  solar_panels: 'солнечные панели',
  barbecue: 'зона барбекю',
  sea_view: 'вид на море',
  street_front: 'выход прямо на улицу',
  loading_dock: 'погрузочная зона',
  open_space: 'гибкая открытая планировка',
  shop_window: 'большие витрины',
  kitchen_equipped: 'полностью оборудованная кухня',
  alarm: 'охранная сигнализация',
};

const ADJ_EN = ['Bright', 'Renovated', 'Sunny', 'Spacious', 'Cozy', 'Modern', 'Charming', 'Elegant', 'Quiet'];
const ADJ_RU_F = ['Светлая', 'Обновлённая', 'Солнечная', 'Просторная', 'Уютная', 'Современная', 'Очаровательная', 'Элегантная', 'Тихая'];
const ADJ_RU_M = ['Светлый', 'Обновлённый', 'Солнечный', 'Просторный', 'Уютный', 'Современный', 'Очаровательный', 'Элегантный', 'Тихий'];

const joinEn = (items: string[]) =>
  items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
const joinRu = (items: string[]) =>
  items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} и ${items[items.length - 1]}`;

const bedroomsRu = (n: number) => `${n} ${n === 1 ? 'спальней' : 'спальнями'}`;

export interface Texts {
  title: string;
  description: string;
}

/** Build the English and Russian title + description for a generated listing. */
export function buildTexts(rng: Rng, c: TextContext): { en: Texts; ru: Texts } {
  const adjIdx = rng.int(0, ADJ_EN.length - 1);
  const adjEn = ADJ_EN[adjIdx] as string;
  const adjRuF = ADJ_RU_F[adjIdx] as string;
  const adjRuM = ADJ_RU_M[adjIdx] as string;
  const beds = c.bedrooms ?? 0;
  const sqm = Math.round(c.areaSqm);

  let titleEn: string;
  let titleRu: string;
  let nounEn: string;
  let nounRu: string;

  if (c.propertyType === 'apartment') {
    titleEn = beds === 0 ? `${adjEn} studio in ${c.areaNameEn}` : `${adjEn} ${beds}-bedroom apartment in ${c.areaNameEn}`;
    titleRu = beds === 0 ? `${adjRuF} студия — ${c.areaNameRu}` : `${adjRuF} квартира с ${bedroomsRu(beds)} — ${c.areaNameRu}`;
    nounEn = beds === 0 ? 'studio' : 'apartment';
    nounRu = beds === 0 ? 'студия' : 'квартира';
  } else if (c.propertyType === 'house') {
    const pool = c.features.includes('pool');
    titleEn = pool ? `Villa with a private pool in ${c.areaNameEn}` : `${adjEn} ${beds}-bedroom house in ${c.areaNameEn}`;
    titleRu = pool ? `Вилла с бассейном — ${c.areaNameRu}` : `${adjRuM} дом с ${bedroomsRu(beds)} — ${c.areaNameRu}`;
    nounEn = 'house';
    nounRu = 'дом';
  } else {
    switch (c.commercialKind) {
      case 'shop':
        titleEn = `Street-level shop in ${c.areaNameEn}`;
        titleRu = `Торговое помещение на первой линии — ${c.areaNameRu}`;
        nounEn = 'shop unit';
        nounRu = 'торговое помещение';
        break;
      case 'restaurant':
        titleEn = `Restaurant premises in ${c.areaNameEn}`;
        titleRu = `Помещение под ресторан — ${c.areaNameRu}`;
        nounEn = 'restaurant space';
        nounRu = 'помещение под общепит';
        break;
      case 'warehouse':
        titleEn = `Warehouse with loading dock near ${c.areaNameEn}`;
        titleRu = `Склад с погрузочной зоной — ${c.areaNameRu}`;
        nounEn = 'warehouse';
        nounRu = 'склад';
        break;
      default:
        titleEn = `${sqm} m² office in ${c.areaNameEn}`;
        titleRu = `Офис ${sqm} м² — ${c.areaNameRu}`;
        nounEn = 'office';
        nounRu = 'офис';
    }
  }

  const featEn = c.features.map((f) => PHRASE_EN[f]).filter((x): x is string => !!x).slice(0, 4);
  const featRu = c.features.map((f) => PHRASE_RU[f]).filter((x): x is string => !!x).slice(0, 4);

  const openersEn = [
    `A ${adjEn.toLowerCase()} ${nounEn} on a calm street in ${c.areaNameEn}, ${c.cityNameEn}.`,
    `Located in ${c.areaNameEn}, this ${nounEn} is close to cafés, shops and public transport.`,
    `This ${nounEn} sits in one of ${c.cityNameEn}'s most sought-after neighbourhoods, ${c.areaNameEn}.`,
  ];
  const openersRu = [
    `${adjRuF} ${nounRu} на тихой улице в районе ${c.areaNameRu}, ${c.cityNameRu}.`,
    `Район ${c.areaNameRu}: рядом кафе, магазины и общественный транспорт.`,
    `Объект расположен в одном из самых востребованных районов — ${c.areaNameRu} (${c.cityNameRu}).`,
  ];
  const idx = rng.int(0, openersEn.length - 1);
  // Russian opener 0 starts with an adjective of the wrong gender for house/commercial — use a neutral one.
  const ruOpenerIdx = idx === 0 && c.propertyType !== 'apartment' ? 1 : idx;

  const sizeEn =
    c.propertyType === 'commercial'
      ? `It offers ${sqm} m² of usable space.`
      : beds === 0
        ? `A smart open-plan layout of ${sqm} m².`
        : `${sqm} m² with ${beds} ${beds === 1 ? 'bedroom' : 'bedrooms'}.`;
  const sizeRu =
    c.propertyType === 'commercial'
      ? `Полезная площадь — ${sqm} м².`
      : beds === 0
        ? `Умная открытая планировка, ${sqm} м².`
        : `${sqm} м², спален: ${beds}.`;

  const featSentenceEn = featEn.length ? `Includes ${joinEn(featEn)}.` : '';
  const featSentenceRu = featRu.length ? `В наличии: ${joinRu(featRu)}.` : '';

  const closingEn =
    c.operation === 'rent'
      ? rng.pick(['Available for viewing this week.', 'Ready to move in.', 'Flexible start date.'])
      : rng.pick(['Documents are ready for a quick closing.', 'A solid long-term purchase.', 'Viewings by appointment.']);
  const closingRu =
    c.operation === 'rent'
      ? rng.pick(['Просмотр возможен на этой неделе.', 'Можно заезжать сразу.', 'Гибкая дата заезда.'])
      : rng.pick(['Документы готовы к быстрой сделке.', 'Надёжная покупка на долгий срок.', 'Просмотр по договорённости.']);

  return {
    en: { title: titleEn, description: [openersEn[idx], sizeEn, featSentenceEn, closingEn].filter(Boolean).join(' ') },
    ru: { title: titleRu, description: [openersRu[ruOpenerIdx], sizeRu, featSentenceRu, closingRu].filter(Boolean).join(' ') },
  };
}
