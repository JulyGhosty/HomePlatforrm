import { pool } from '../db/pool.js';
import { migrate } from '../db/migrate.js';
import { seed } from './seed.js';

// Usage: npm run seed [-- --count 600 --seed 7]
const arg = (name: string): number | undefined => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? Number(process.argv[i + 1]) : undefined;
};

try {
  await migrate(pool);
  const stats = await seed(pool, { count: arg('count'), seed: arg('seed') });
  console.log('Seeded:', stats);
} finally {
  await pool.end();
}
