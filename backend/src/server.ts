import { config } from './config.js';
import { createApp } from './app.js';
import { pool } from './db/pool.js';

const app = createApp(pool);
const server = app.listen(config.port, () => {
  console.log(`HomePlatform API listening on http://localhost:${config.port}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.close(() => void pool.end().then(() => process.exit(0)));
  });
}
