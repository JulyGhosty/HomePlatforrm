import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { generateCatalogue } from '../src/seed/generate.js';

const NOW = new Date('2026-06-15T12:00:00Z');
const assets = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets');
const catalogue = generateCatalogue({ seed: 42, count: 300, now: NOW });

describe('generateCatalogue', () => {
  it('is deterministic for a given seed and clock', () => {
    expect(generateCatalogue({ seed: 42, count: 300, now: NOW })).toEqual(catalogue);
    expect(generateCatalogue({ seed: 43, count: 300, now: NOW })).not.toEqual(catalogue);
  });

  it('produces unique ids', () => {
    expect(new Set(catalogue.map((l) => l.id)).size).toBe(catalogue.length);
  });

  it('keeps operation, rent term and price period consistent (mirrors the DB checks)', () => {
    for (const l of catalogue) {
      if (l.operation === 'buy') {
        expect(l.rentTerm).toBeNull();
        expect(l.pricePeriod).toBe('total');
      } else {
        expect(['long_term', 'short_term', 'daily']).toContain(l.rentTerm);
        expect(l.pricePeriod).toBe(l.rentTerm === 'daily' ? 'day' : 'month');
      }
    }
  });

  it('ends every price history on the advertised price', () => {
    for (const l of catalogue) {
      if (l.priceAmount === null) {
        expect(l.events).toEqual([]);
        continue;
      }
      expect(l.events[0]?.kind).toBe('first_seen');
      expect(l.events.at(-1)?.amount).toBe(l.priceAmount);
      const times = l.events.map((e) => e.observedAt.getTime());
      expect([...times].sort((a, b) => a - b)).toEqual(times);
      expect(times.every((t) => t <= NOW.getTime())).toBe(true);
    }
  });

  it('reports a recent price cut only when the latest change really was a cut', () => {
    const reduced = catalogue.filter((l) => l.lastDropPct !== null);
    expect(reduced.length).toBeGreaterThan(10);
    for (const l of reduced) {
      expect(l.lastDropPct).toBeGreaterThan(0);
      expect(NOW.getTime() - (l.lastDropAt as Date).getTime()).toBeLessThanOrEqual(30 * 86_400_000);
    }
  });

  it('only references photo files that ship with the repo, in full size and thumbnail', () => {
    const files = new Set(catalogue.flatMap((l) => l.media));
    expect(files.size).toBeGreaterThan(20);
    for (const url of files) {
      const name = url.replace('/media/photos/', '');
      expect(existsSync(path.join(assets, 'photos', name)), name).toBe(true);
      expect(existsSync(path.join(assets, 'photos', 'thumbs', name)), `thumb ${name}`).toBe(true);
    }
    for (const l of catalogue) expect(l.media.length).toBeGreaterThanOrEqual(2);
  });

  it('covers every property type and both operations', () => {
    const kinds = new Set(catalogue.map((l) => `${l.operation}:${l.propertyType}`));
    for (const op of ['rent', 'buy']) {
      for (const t of ['apartment', 'house', 'commercial']) expect(kinds.has(`${op}:${t}`)).toBe(true);
    }
  });

  it('has no real-world contact details and no reference to other products', () => {
    const blob = JSON.stringify(catalogue);
    expect(blob.toLowerCase()).not.toContain('settle');
    const emails = blob.match(/[\w.+-]+@[\w.-]+\.\w+/g) ?? [];
    expect(emails.length).toBeGreaterThan(0);
    for (const e of emails) expect(e.endsWith('.example'), e).toBe(true);
  });
});
