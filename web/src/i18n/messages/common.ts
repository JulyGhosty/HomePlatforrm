import type { Msg } from '../types';

export default {
  'app.name': { en: 'HomePlatform', ru: 'HomePlatform' },
  'app.tagline': { en: 'Find your next home or workspace', ru: 'Найдите свой следующий дом или офис' },

  'nav.home': { en: 'Home', ru: 'Главная' },
  'nav.search': { en: 'Search', ru: 'Поиск' },
  'nav.map': { en: 'Map', ru: 'Карта' },
  'nav.guides': { en: 'Guides', ru: 'Гайды' },
  'nav.settings': { en: 'Settings', ru: 'Настройки' },
  'nav.assistant': { en: 'Assistant', ru: 'Помощник' },
  'nav.back': { en: 'Back', ru: 'Назад' },

  'common.retry': { en: 'Try again', ru: 'Повторить' },
  'common.close': { en: 'Close', ru: 'Закрыть' },
  'common.done': { en: 'Done', ru: 'Готово' },
  'common.any': { en: 'Any', ru: 'Любой' },
  'common.seeAll': { en: 'See all', ru: 'Все' },
  'common.loading': { en: 'Loading…', ru: 'Загрузка…' },
  'common.copy': { en: 'Copy', ru: 'Копировать' },
  'common.copied': { en: 'Copied', ru: 'Скопировано' },
  'error.generic': { en: 'Something went wrong. Please try again.', ru: 'Что-то пошло не так. Попробуйте ещё раз.' },
  'error.network': {
    en: 'Cannot reach the server. Is the API running?',
    ru: 'Не удаётся связаться с сервером. API запущен?',
  },
  'error.notFound': { en: 'This page does not exist.', ru: 'Такой страницы нет.' },
  'error.listingGone': {
    en: 'This listing is no longer available.',
    ru: 'Это объявление больше недоступно.',
  },

  'operation.rent': { en: 'Rent', ru: 'Аренда' },
  'operation.buy': { en: 'Buy', ru: 'Покупка' },
  'property.apartment': { en: 'Apartment', ru: 'Квартира' },
  'property.house': { en: 'House', ru: 'Дом' },
  'property.commercial': { en: 'Commercial', ru: 'Коммерческая' },
  'property.land': { en: 'Land', ru: 'Участок' },
  'rentTerm.long_term': { en: 'Long-term', ru: 'Долгосрочная' },
  'rentTerm.short_term': { en: 'Short-term', ru: 'Краткосрочная' },
  'rentTerm.daily': { en: 'Daily', ru: 'Посуточная' },
  'period.month': { en: '/mo', ru: '/мес' },
  'period.day': { en: '/day', ru: '/сутки' },
  'price.onRequest': { en: 'Price on request', ru: 'Цена по запросу' },
  'bedrooms.studio': { en: 'Studio', ru: 'Студия' },
  'bedrooms.count': {
    en: { one: '{count} bedroom', other: '{count} bedrooms' },
    ru: { one: '{count} спальня', few: '{count} спальни', many: '{count} спален', other: '{count} спальни' },
  },
  'bathrooms.count': {
    en: { one: '{count} bath', other: '{count} baths' },
    ru: { one: '{count} ванная', few: '{count} ванные', many: '{count} ванных', other: '{count} ванной' },
  },
} satisfies Record<string, Msg>;
