import type { Msg } from '../types';

export default {
  'settings.title': { en: 'Settings', ru: 'Настройки' },
  'settings.language': { en: 'Language', ru: 'Язык' },
  'settings.language.system': { en: 'System default', ru: 'Как в системе' },
  'settings.theme': { en: 'Appearance', ru: 'Оформление' },
  'settings.theme.system': { en: 'System', ru: 'Системное' },
  'settings.theme.light': { en: 'Light', ru: 'Светлое' },
  'settings.theme.dark': { en: 'Dark', ru: 'Тёмное' },
  'settings.about': { en: 'About', ru: 'О приложении' },
  'settings.about.text': {
    en: 'HomePlatform is a self-hosted real-estate listings platform. Listings, prices and agencies shown here are generated demo data.',
    ru: 'HomePlatform — локально разворачиваемая платформа объявлений о недвижимости. Объекты, цены и агентства здесь — сгенерированные демонстрационные данные.',
  },
  'settings.photos': {
    en: 'Stock photographs are used under the Unsplash License.',
    ru: 'Стоковые фотографии используются по лицензии Unsplash.',
  },
} satisfies Record<string, Msg>;
