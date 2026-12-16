import { describe, expect, it } from 'vitest';
import type { AppConfig } from '../api/types';
import { applyRequest, normalise, parseRequest } from './assistant';
import { translate } from '../i18n';
import { EMPTY_FILTERS } from './filters';

const place = (slug: string, nameEn: string, nameRu: string) => ({ slug, name: nameEn, nameEn, nameRu, lat: 0, lng: 0, listings: 1 });
const config: Pick<AppConfig, 'cities' | 'areas'> = {
  cities: [place('lisbon', 'Lisbon', 'Лиссабон'), place('porto', 'Porto', 'Порту'), place('cascais', 'Cascais', 'Кашкайш')],
  areas: [
    { ...place('alfama', 'Alfama', 'Алфама'), citySlug: 'lisbon' },
    { ...place('principe-real', 'Príncipe Real', 'Принсипи-Реал'), citySlug: 'lisbon' },
    { ...place('estrela', 'Estrela', 'Эштрела'), citySlug: 'lisbon' },
    { ...place('boavista', 'Boavista', 'Боависта'), citySlug: 'porto' },
    { ...place('cascais-centre', 'Cascais Centre', 'Центр Кашкайша'), citySlug: 'cascais' },
  ],
};
const parse = (s: string) => parseRequest(s, config);

describe('normalise', () => {
  it('drops accents and case but keeps Russian "й"', () => {
    expect(normalise('  PRÍNCIPE   Real ')).toBe('principe real');
    expect(normalise('Квартира на Ёлке, Байша')).toBe('квартира на елке, байша');
    expect(normalise('Белый')).toBe('белый');
  });
});

describe('parseRequest — English', () => {
  it('reads the example from the home screen', () => {
    const r = parse('2-bedroom in Alfama under €1,500');
    expect(r.filters).toMatchObject({ bedrooms: ['2'], areas: ['alfama'], city: 'lisbon', maxPrice: 1500, currency: 'EUR' });
    expect(r.recognised).toBe(3);
  });

  it('reads operation, type and city', () => {
    expect(parse('I want to buy a house in Porto').filters).toMatchObject({ operation: 'buy', propertyType: 'house', city: 'porto' });
    expect(parse('flat to rent in Cascais').filters).toMatchObject({ operation: 'rent', propertyType: 'apartment', city: 'cascais' });
  });

  it('does not take "home" for a house', () => {
    expect(parse('find me a home in Lisbon').filters.propertyType).toBeUndefined();
  });

  it('reads price ranges and one-sided limits', () => {
    expect(parse('between 1000 and 1500 euros').filters).toMatchObject({ minPrice: 1000, maxPrice: 1500, currency: 'EUR' });
    expect(parse('1000-1500 €').filters).toMatchObject({ minPrice: 1000, maxPrice: 1500 });
    expect(parse('over $2,000').filters).toMatchObject({ minPrice: 2000, currency: 'USD' });
    expect(parse('buy up to 350k').filters).toMatchObject({ operation: 'buy', maxPrice: 350000 });
    expect(parse('under 1.2m').filters.maxPrice).toBe(1200000);
    expect(parse('£900').filters).toMatchObject({ maxPrice: 900, currency: 'GBP' });
  });

  it('leaves a bare number alone: it is not known to be money', () => {
    const r = parse('1500');
    expect(r.filters).toEqual({});
    expect(r.recognised).toBe(0);
  });

  it('keeps bedrooms and prices apart', () => {
    expect(parse('up to 3 bedrooms').filters).toEqual({ bedrooms: ['3'] });
    expect(parse('3 bedrooms under 2000').filters).toMatchObject({ bedrooms: ['3'], maxPrice: 2000 });
  });

  it('reads bedroom lists, ranges, words and the 4+ bucket', () => {
    expect(parse('2 or 3 bedrooms').filters.bedrooms).toEqual(['2', '3']);
    expect(parse('2-4 bed').filters.bedrooms).toEqual(['2', '3', '4+']);
    expect(parse('1 or 4-bedroom').filters.bedrooms).toEqual(['1', '4+']);
    expect(parse('two bedroom').filters.bedrooms).toEqual(['2']);
    expect(parse('5 bedrooms').filters.bedrooms).toEqual(['4+']);
    expect(parse('T2 in Boavista').filters).toMatchObject({ bedrooms: ['2'], areas: ['boavista'] });
  });

  it('treats a studio as a flat covered by the 1 bucket', () => {
    expect(parse('studio').filters).toMatchObject({ propertyType: 'apartment', bedrooms: ['1'] });
  });

  it('finds accented names without accents, and the longest name first', () => {
    expect(parse('principe real').filters.areas).toEqual(['principe-real']);
    expect(parse('cascais centre').filters).toMatchObject({ areas: ['cascais-centre'], city: 'cascais' });
    expect(parse('Cascais').filters).toEqual({ city: 'cascais' });
  });

  it('leaves the city open when neighbourhoods span several', () => {
    const r = parse('Alfama or Boavista');
    expect(r.filters.areas).toEqual(['alfama', 'boavista']);
    expect(r.filters.city).toBeUndefined();
  });

  it('reads rent terms and implies renting', () => {
    expect(parse('short-term in Lisbon').filters).toMatchObject({ rentTerm: 'short_term', operation: 'rent' });
    expect(parse('per night').filters).toMatchObject({ rentTerm: 'daily', operation: 'rent' });
  });

  it('does not guess between renting and buying', () => {
    expect(parse('rent or buy in Porto').filters.operation).toBeUndefined();
  });

  it('reads sort wishes', () => {
    expect(parse('cheapest flats').filters.sort).toBe('price_asc');
    expect(parse('newest listings').filters.sort).toBe('newest');
    expect(parse('price drops in Lisbon').filters.sort).toBe('reduced');
  });

  it('says it did not understand nonsense', () => {
    expect(parse('hello there, how are you?').recognised).toBe(0);
    expect(parse('').recognised).toBe(0);
  });
});

describe('parseRequest — Russian', () => {
  it('reads the example from the home screen', () => {
    const r = parse('2 спальни в Алфаме до 1500 €');
    expect(r.filters).toMatchObject({ bedrooms: ['2'], areas: ['alfama'], city: 'lisbon', maxPrice: 1500, currency: 'EUR' });
  });

  it('reads operation, type and city with case endings', () => {
    expect(parse('хочу снять квартиру в Лиссабоне').filters).toMatchObject({ operation: 'rent', propertyType: 'apartment', city: 'lisbon' });
    expect(parse('купить дом в Порту').filters).toMatchObject({ operation: 'buy', propertyType: 'house', city: 'porto' });
    expect(parse('офис в Кашкайше').filters).toMatchObject({ propertyType: 'commercial', city: 'cascais' });
  });

  it('reads prices in words and with separators', () => {
    expect(parse('от 1 000 до 1 500 евро').filters).toMatchObject({ minPrice: 1000, maxPrice: 1500, currency: 'EUR' });
    expect(parse('купить до 300 тыс').filters).toMatchObject({ operation: 'buy', maxPrice: 300000 });
    expect(parse('до 2 млн').filters.maxPrice).toBe(2000000);
    expect(parse('не дороже 1200 долларов').filters).toMatchObject({ maxPrice: 1200, currency: 'USD' });
  });

  it('reads compact bedroom wording', () => {
    expect(parse('двухкомнатная').filters.bedrooms).toEqual(['2']);
    expect(parse('трешка').filters.bedrooms).toEqual(['3']);
    expect(parse('3 комнаты').filters.bedrooms).toEqual(['3']);
    expect(parse('1-2 спальни').filters.bedrooms).toEqual(['1', '2']);
  });

  it('reads rent terms and sort wishes', () => {
    expect(parse('посуточно').filters).toMatchObject({ rentTerm: 'daily' });
    expect(parse('самые новые').filters.sort).toBe('newest');
  });
});

describe('applyRequest', () => {
  const base = { ...EMPTY_FILTERS, operation: 'rent' as const, bedrooms: ['2'], areas: ['alfama'], city: 'lisbon', maxPrice: 1500 };

  it('keeps what the follow-up does not mention', () => {
    const next = applyRequest(base, parse('under 1200'), EMPTY_FILTERS);
    expect(next).toMatchObject({ operation: 'rent', bedrooms: ['2'], areas: ['alfama'], maxPrice: 1200 });
  });

  it('replaces neighbourhoods when new ones are named', () => {
    const next = applyRequest(base, parse('in Estrela instead'), EMPTY_FILTERS);
    expect(next.areas).toEqual(['estrela']);
    expect(next.city).toBe('lisbon');
  });

  it('drops the old neighbourhoods when only another city is named', () => {
    const next = applyRequest(base, parse('Porto'), EMPTY_FILTERS);
    expect(next.city).toBe('porto');
    expect(next.areas).toEqual([]);
  });

  it('forgets everything on "start over"', () => {
    const next = applyRequest(base, parse('start over, buy a house'), EMPTY_FILTERS);
    expect(next).toMatchObject({ operation: 'buy', propertyType: 'house', bedrooms: [], areas: [] });
    expect(next.maxPrice).toBeUndefined();
  });

  it('never keeps a rent term on a purchase', () => {
    const next = applyRequest({ ...base, rentTerm: 'long_term' }, parse('buy'), EMPTY_FILTERS);
    expect(next.operation).toBe('buy');
    expect(next.rentTerm).toBeUndefined();
  });
});

describe('the suggestions shown in the UI', () => {
  const real: Pick<AppConfig, 'cities' | 'areas'> = {
    cities: config.cities,
    areas: [...config.areas, { ...place('arroios', 'Arroios', 'Арройуш'), citySlug: 'lisbon' }],
  };
  for (const locale of ['en', 'ru'] as const) {
    for (const key of ['assistant.example1', 'assistant.example2', 'assistant.example3', 'assistant.example4'] as const) {
      it(`${key} (${locale}) is understood in full`, () => {
        const sentence = translate(locale, key);
        const r = parseRequest(sentence, real);
        expect(r.recognised, sentence).toBeGreaterThanOrEqual(3);
      });
    }
  }
  it('the home-screen hint finds Arroios', () => {
    expect(parseRequest(translate('ru', 'assistant.example1'), real).filters.areas).toEqual(['arroios']);
  });
});
