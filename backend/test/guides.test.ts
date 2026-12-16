import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { ALL_GUIDES } from '../src/guides/index.js';
import type { Block } from '../src/guides/types.js';
import type { Pool } from 'pg';

// The guides are static: the API must serve them without touching the database.
const app = createApp(null as unknown as Pool);
const get = (url: string) => request(app).get(url);

const texts = (b: Block, locale: 'en' | 'ru'): string[] =>
  b.type === 'ul' || b.type === 'ol' ? b.items[locale] : [b.text[locale]];

describe('guides content', () => {
  it('has unique ids and both topics', () => {
    expect(new Set(ALL_GUIDES.map((g) => g.id)).size).toBe(ALL_GUIDES.length);
    expect(new Set(ALL_GUIDES.map((g) => g.topic))).toEqual(new Set(['rent', 'buy']));
  });

  it('has one featured card per topic', () => {
    for (const topic of ['rent', 'buy']) {
      expect(ALL_GUIDES.filter((g) => g.topic === topic && g.featured)).toHaveLength(1);
    }
  });

  it('is fully translated: Russian text is Cyrillic, nothing is empty, lists match in length', () => {
    for (const g of ALL_GUIDES) {
      expect(g.title.ru, g.id).toMatch(/[А-Яа-я]/);
      expect(g.summary.ru, g.id).toMatch(/[А-Яа-я]/);
      for (const b of g.body) {
        for (const locale of ['en', 'ru'] as const) {
          for (const t of texts(b, locale)) expect(t.trim().length, `${g.id} ${locale}`).toBeGreaterThan(0);
        }
        if (b.type === 'ul' || b.type === 'ol') expect(b.items.ru.length, g.id).toBe(b.items.en.length);
        if (b.type !== 'ul' && b.type !== 'ol') expect(b.text.ru, g.id).toMatch(/[А-Яа-я]/);
      }
    }
  });

  it('never mentions another product', () => {
    expect(JSON.stringify(ALL_GUIDES).toLowerCase()).not.toContain('settle');
  });
});

describe('guides API', () => {
  it('lists guides by topic in the requested language', async () => {
    const rent = (await get('/api/guides?topic=rent&locale=en')).body.guides;
    expect(rent.length).toBeGreaterThanOrEqual(6);
    expect(rent.every((g: { topic: string }) => g.topic === 'rent')).toBe(true);
    expect(rent[0]).not.toHaveProperty('body');
    const ru = (await get('/api/guides?topic=buy&locale=ru')).body.guides;
    expect(ru[0].title).toMatch(/[А-Яа-я]/);
    expect((await get('/api/guides')).body.guides.length).toBe(ALL_GUIDES.length);
  });

  it('returns a full card with localised blocks', async () => {
    const res = await get('/api/guides/rent-viewing-checklist?locale=ru');
    expect(res.status).toBe(200);
    expect(res.body.body.some((b: { type: string }) => b.type === 'ul')).toBe(true);
    expect(res.body.body[0].text).toMatch(/[А-Яа-я]/);
  });

  it('404s on an unknown card and 400s on a bad topic', async () => {
    expect((await get('/api/guides/nope')).status).toBe(404);
    expect((await get('/api/guides?topic=lease')).status).toBe(400);
  });
});
