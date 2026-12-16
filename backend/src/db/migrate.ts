import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Pool } from 'pg';

const here = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.resolve(here, '../../migrations');

/**
 * Apply every `migrations/*.sql` file that has not run yet, in file-name order.
 * Each file runs in its own transaction and is recorded in `schema_migrations`,
 * so re-running is a no-op. Returns the names applied by this call.
 */
export async function migrate(pool: Pool, dir = MIGRATIONS_DIR): Promise<string[]> {
  const { rows: enc } = await pool.query<{ server_encoding: string }>('show server_encoding');
  if (enc[0]?.server_encoding !== 'UTF8') {
    throw new Error(
      `The database encoding is ${enc[0]?.server_encoding}, but HomePlatform needs UTF8 ` +
        '(listings contain Cyrillic text). Recreate the database with ENCODING \'UTF8\'.',
    );
  }
  await pool.query(`
    create table if not exists schema_migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    )`);
  const done = new Set(
    (await pool.query<{ name: string }>('select name from schema_migrations')).rows.map((r) => r.name),
  );
  const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
  const applied: string[] = [];
  for (const file of files) {
    if (done.has(file)) continue;
    const sql = await readFile(path.join(dir, file), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('begin');
      await client.query(sql);
      await client.query('insert into schema_migrations (name) values ($1)', [file]);
      await client.query('commit');
      applied.push(file);
    } catch (err) {
      await client.query('rollback');
      throw new Error(`Migration ${file} failed: ${(err as Error).message}`);
    } finally {
      client.release();
    }
  }
  return applied;
}
