import type { Msg } from '../types';

export default {
  'assistant.title': { en: 'Assistant', ru: 'Помощник' },
  'assistant.intro': {
    en: 'Describe the home you want in a sentence — deal, type, bedrooms, neighbourhood and budget — and I will set up the search.',
    ru: 'Опишите жильё одной фразой — сделка, тип, спальни, район и бюджет — и я настрою поиск.',
  },
  'assistant.limits': {
    en: 'This is not an AI model: it matches your words to the search filters, so keep to those topics.',
    ru: 'Это не нейросеть: помощник сопоставляет слова с фильтрами поиска, поэтому держитесь этих тем.',
  },
  'assistant.examples': { en: 'Try one of these', ru: 'Попробуйте' },
  'assistant.example1': { en: '2-bedroom in Arroios under €1,500', ru: '2 спальни в Арройуше до 1500 €' },
  'assistant.example2': { en: 'Buy a house in Cascais up to 900k', ru: 'Купить дом в Кашкайше до 900 тыс' },
  'assistant.example3': { en: 'Studio to rent in Porto', ru: 'Студия в аренду в Порту' },
  'assistant.example4': { en: 'Office in Lisbon, newest first', ru: 'Офис в Лиссабоне, сначала новые' },
  'assistant.placeholder': { en: 'Describe what you are looking for…', ru: 'Опишите, что вы ищете…' },
  'assistant.send': { en: 'Send', ru: 'Отправить' },
  'assistant.new': { en: 'New chat', ru: 'Новый чат' },
  'assistant.you': { en: 'You', ru: 'Вы' },
  'assistant.looked': { en: 'I searched for:', ru: 'Я искал:' },
  'assistant.found': {
    en: { one: '{count} listing matches.', other: '{count} listings match.' },
    ru: {
      one: 'Подходит {count} объявление.',
      few: 'Подходят {count} объявления.',
      many: 'Подходят {count} объявлений.',
      other: 'Подходят {count} объявления.',
    },
  },
  'assistant.none': {
    en: 'Nothing matches that yet. Try a higher budget, fewer bedrooms or a wider area — for example “under 2,500” or “start over”.',
    ru: 'Пока ничего не подходит. Увеличьте бюджет, уберите часть условий или расширьте район — например, «до 2500» или «начать заново».',
  },
  'assistant.refineHint': {
    en: 'You can keep refining: “under 1,200”, “in Estrela instead”, “3 bedrooms”, “start over”.',
    ru: 'Можно уточнять: «до 1200», «лучше в Эштреле», «3 спальни», «начать заново».',
  },
  'assistant.showAll': { en: 'Show all {count} in Search', ru: 'Показать все ({count}) в поиске' },
  'assistant.onMap': { en: 'On the map', ru: 'На карте' },
  'assistant.adjust': { en: 'Adjust filters', ru: 'Настроить фильтры' },
  'assistant.noIdea': {
    en: 'I could not find anything to search for in that. I understand the deal (rent or buy), the type (apartment, house, office), bedrooms, a city or neighbourhood, and a price.',
    ru: 'Я не нашёл в этом ничего для поиска. Я понимаю сделку (аренда или покупка), тип (квартира, дом, офис), число спален, город или район и цену.',
  },
  'assistant.reset': { en: 'Starting from scratch.', ru: 'Начинаем с нуля.' },
  'assistant.configError': { en: 'The assistant needs the list of places and could not load it.', ru: 'Помощнику нужен список районов, но загрузить его не удалось.' },
} satisfies Record<string, Msg>;
