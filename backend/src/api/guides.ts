import { Router } from 'express';
import { z } from 'zod';
import { getGuide, listGuides } from '../guides/index.js';
import { LOCALES } from './filters.js';
import { HttpError, route } from './http.js';

const blank = (v: unknown) => (v === '' ? undefined : v);
const query = z.object({
  locale: z.preprocess(blank, z.enum(LOCALES).default('en')),
  topic: z.preprocess(blank, z.enum(['rent', 'buy']).optional()),
});

/** Renting and buying guides. The content is static and ships with the API — no database involved. */
export function guidesRouter(): Router {
  const router = Router();

  router.get(
    '/',
    route((req, res) => {
      const { locale, topic } = query.parse(req.query);
      res.json({ guides: listGuides(locale, topic) });
    }),
  );

  router.get(
    '/:id',
    route((req, res) => {
      const { locale } = query.parse(req.query);
      const guide = getGuide(String(req.params.id), locale);
      if (!guide) throw new HttpError(404, 'not_found');
      res.json(guide);
    }),
  );

  return router;
}
