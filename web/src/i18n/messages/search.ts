import type { Msg } from '../types';

export default {
  'search.title': { en: 'Search', ru: 'Поиск' },
  'search.placeholder': { en: 'City, neighbourhood, keyword…', ru: 'Город, район, ключевое слово…' },
  'search.show': {
    en: { one: 'Show {count} listing', other: 'Show {count} listings' },
    ru: { one: 'Показать {count} объявление', few: 'Показать {count} объявления', many: 'Показать {count} объявлений', other: 'Показать {count} объявления' },
  },
  'search.showNone': { en: 'No listings match', ru: 'Ничего не найдено' },
  'search.clear': { en: 'Clear all', ru: 'Сбросить всё' },

  'filters.title': { en: 'Filters', ru: 'Фильтры' },
  'filters.operation': { en: 'Deal', ru: 'Сделка' },
  'filters.all': { en: 'All', ru: 'Все' },
  'filters.rentTerm': { en: 'Rent term', ru: 'Срок аренды' },
  'filters.bedrooms': { en: 'Bedrooms', ru: 'Спальни' },
  'filters.bedroomsHint': { en: '1 includes studios', ru: '1 включает студии' },
  'filters.propertyType': { en: 'Property type', ru: 'Тип объекта' },
  'filters.price': { en: 'Price', ru: 'Цена' },
  'filters.priceHintRent': { en: 'Per month; daily rentals are counted at 30 days', ru: 'В месяц; посуточные считаются за 30 дней' },
  'filters.priceHintBuy': { en: 'Total price', ru: 'Полная стоимость' },
  'filters.min': { en: 'Min', ru: 'От' },
  'filters.max': { en: 'Max', ru: 'До' },
  'filters.currency': { en: 'Currency', ru: 'Валюта' },
  'filters.place': { en: 'Location', ru: 'Расположение' },
  'filters.city': { en: 'City', ru: 'Город' },
  'filters.areas': { en: 'Neighbourhoods', ru: 'Районы' },
  'filters.remove': { en: 'Remove filter: {label}', ru: 'Убрать фильтр: {label}' },
  'filters.button': { en: 'Filters', ru: 'Фильтры' },

  'results.title': { en: 'Results', ru: 'Результаты' },
  'results.count': {
    en: { one: '{count} listing', other: '{count} listings' },
    ru: { one: '{count} объявление', few: '{count} объявления', many: '{count} объявлений', other: '{count} объявления' },
  },
  'results.empty': { en: 'No listings match your filters.', ru: 'Нет объявлений по вашим фильтрам.' },
  'results.emptyHint': { en: 'Try widening the price or removing a filter.', ru: 'Расширьте диапазон цены или уберите фильтр.' },
  'results.loadMore': { en: 'Show more', ru: 'Показать ещё' },
  'results.shown': { en: 'Showing {shown} of {total}', ru: 'Показано {shown} из {total}' },

  'sort.label': { en: 'Sort', ru: 'Сортировка' },
  'sort.relevance': { en: 'Relevance', ru: 'По релевантности' },
  'sort.newest': { en: 'Newest', ru: 'Сначала новые' },
  'sort.price_asc': { en: 'Price: low to high', ru: 'Цена: по возрастанию' },
  'sort.price_desc': { en: 'Price: high to low', ru: 'Цена: по убыванию' },
  'sort.reduced': { en: 'Recently reduced', ru: 'Недавно снижена цена' },

  'card.new': { en: 'New', ru: 'Новое' },
  'card.drop': { en: '↓ {pct}%', ru: '↓ {pct}%' },
  'card.direct': { en: 'Listed directly', ru: 'От владельца' },
  'card.by': { en: 'Listed by {name}', ru: 'Агентство: {name}' },
  'card.area': { en: 'Area only', ru: 'Только район' },
  'card.photos': {
    en: { one: '{count} photo', other: '{count} photos' },
    ru: { one: '{count} фото', few: '{count} фото', many: '{count} фото', other: '{count} фото' },
  },
  'card.daysListed': {
    en: { one: 'Listed {count} day ago', other: 'Listed {count} days ago' },
    ru: { one: 'Опубликовано {count} день назад', few: 'Опубликовано {count} дня назад', many: 'Опубликовано {count} дней назад', other: 'Опубликовано {count} дня назад' },
  },
  'card.listedToday': { en: 'Listed today', ru: 'Опубликовано сегодня' },
} satisfies Record<string, Msg>;
