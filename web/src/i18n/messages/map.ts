import type { Msg } from '../types';

export default {
  'map.inView': {
    en: { one: '{count} listing in view', other: '{count} listings in view' },
    ru: { one: '{count} объявление в области', few: '{count} объявления в области', many: '{count} объявлений в области', other: '{count} объявления в области' },
  },
  'map.empty': { en: 'No listings in this area', ru: 'В этой области нет объявлений' },
  'map.legend': {
    en: 'Dashed pins are approximate: a neighbourhood centre, not an address.',
    ru: 'Пунктирные метки приблизительные: центр района, а не адрес.',
  },
  'map.stackTitle': {
    en: { one: '{count} listing here', other: '{count} listings here' },
    ru: { one: '{count} объявление здесь', few: '{count} объявления здесь', many: '{count} объявлений здесь', other: '{count} объявления здесь' },
  },
  'map.stackHint': {
    en: 'These listings share one pin — often the same building.',
    ru: 'Эти объявления на одной метке — часто это один дом.',
  },
  'map.closePreview': { en: 'Close preview', ru: 'Закрыть превью' },
  'map.truncated': { en: 'Zoom in to see every listing.', ru: 'Приблизьте карту, чтобы увидеть все объявления.' },
  'map.cluster': {
    en: { one: '{count} listing — zoom in', other: '{count} listings — zoom in' },
    ru: { one: '{count} объявление — приблизить', few: '{count} объявления — приблизить', many: '{count} объявлений — приблизить', other: '{count} объявления — приблизить' },
  },
  'map.stack': {
    en: { one: '{count} listing on one pin', other: '{count} listings on one pin' },
    ru: { one: '{count} объявление на одной метке', few: '{count} объявления на одной метке', many: '{count} объявлений на одной метке', other: '{count} объявления на одной метке' },
  },
  'map.pin': { en: 'Listing at {price}', ru: 'Объявление: {price}' },
} satisfies Record<string, Msg>;
