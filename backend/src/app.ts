import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express, { type Express } from 'express';
import type { Pool } from 'pg';
import { configRouter } from './api/config.js';
import { detailRouter } from './api/detail.js';
import { guidesRouter } from './api/guides.js';
import { errorHandler } from './api/http.js';
import { mapRouter } from './api/map.js';
import { searchRouter } from './api/search.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.resolve(here, '../assets');
const WEB_DIST = path.resolve(here, '../../web/dist');

export function createApp(pool: Pool): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    pool.query('select 1').then(
      () => res.json({ status: 'ok' }),
      () => res.status(503).json({ status: 'db_unavailable' }),
    );
  });
  app.use('/api/config', configRouter(pool));
  app.use('/api/guides', guidesRouter());
  app.use('/api/listings/search', searchRouter(pool));
  app.use('/api/listings/map', mapRouter(pool));
  app.use('/api/listings', detailRouter(pool));
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'not_found' });
  });

  // Listing photos (full size in /media/photos, 480px thumbnails in /media/photos/thumbs).
  app.use('/media', express.static(ASSETS_DIR, { maxAge: '7d' }));

  // `npm run build && npm start` serves the web UI from the same process.
  if (existsSync(path.join(WEB_DIST, 'index.html'))) {
    app.use(express.static(WEB_DIST));
    app.get('*', (_req, res) => res.sendFile(path.join(WEB_DIST, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
