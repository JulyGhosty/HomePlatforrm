import { pool } from './pool.js';
import { migrate } from './migrate.js';
import { seed } from '../seed/seed.js';

// Drops everything in the public schema, then migrates and seeds from scratch.
try {
  await pool.query('drop schema public cascade; create schema public;');
  await migrate(pool);
  const stats = await seed(pool);
  console.log('Reset complete:', stats);
} finally {
  await pool.end();
}
