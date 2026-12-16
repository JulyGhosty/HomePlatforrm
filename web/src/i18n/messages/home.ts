import type { Msg } from '../types';

export default {
  'home.askHint': {
    en: 'Ask: “2-bedroom in Arroios under €1,500”',
    ru: 'Спросите: «2 спальни в Арройуше до 1500 €»',
  },
  'home.filtersLabel': { en: 'Open the filters', ru: 'Открыть фильтры' },
  'home.newest': { en: 'Newest listings', ru: 'Новые объявления' },
  'home.reduced': { en: 'Recently reduced', ru: 'Цена снижена' },
  'home.empty': { en: 'No listings to show yet.', ru: 'Пока нет объявлений.' },
} satisfies Record<string, Msg>;
