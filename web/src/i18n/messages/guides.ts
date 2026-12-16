import type { Msg } from '../types';

export default {
  'guides.title': { en: 'Guides', ru: 'Гайды' },
  'guides.rent': { en: 'Renting', ru: 'Аренда' },
  'guides.buy': { en: 'Buying', ru: 'Покупка' },
  'guides.featured': { en: 'Start here', ru: 'С чего начать' },
  'guides.minutes': { en: '{count} min read', ru: '{count} мин чтения' },
  'guides.empty': { en: 'No guides yet.', ru: 'Пока нет гайдов.' },
  'guides.pick': { en: 'Guide', ru: 'Гайд' },
  'guides.disclaimer': {
    en: 'General information only — not legal or financial advice. Rules differ by country and contract.',
    ru: 'Только общая информация, а не юридическая или финансовая консультация. Правила зависят от страны и договора.',
  },
  'guides.next': { en: 'Next', ru: 'Дальше' },
  'guides.notFound': { en: 'This guide does not exist.', ru: 'Такого гайда нет.' },
  'guides.category.overview': { en: 'Overview', ru: 'Обзор' },
  'guides.category.advice': { en: 'Advice', ru: 'Советы' },
  'guides.category.checklist': { en: 'Checklist', ru: 'Чек-лист' },
  'guides.category.warning': { en: 'Watch out', ru: 'Осторожно' },
  'guides.category.howto': { en: 'How-to', ru: 'Инструкция' },
  'guides.category.reference': { en: 'Reference', ru: 'Справочник' },
  'guides.tip': { en: 'Tip', ru: 'Совет' },
  'guides.warn': { en: 'Be careful', ru: 'Внимание' },
} satisfies Record<string, Msg>;
