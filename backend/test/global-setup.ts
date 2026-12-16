import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import { migrate } from '../src/db/migrate.js';
import { seed } from '../src/seed/seed.js';

const PORT = 54391;

/** Starts a throw-away PostgreSQL, migrates and seeds it, and tears it down afterwards. */
export default async function setup(): Promise<() => Promise<void>> {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'homeplatform-test-'));
  const server = new EmbeddedPostgres({
    databaseDir: dir,
    user: 'postgres',
    password: 'postgres',
    port: PORT,
    persistent: false,
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    onLog: () => {},
    onError: () => {},
  });
  await server.initialise();
  await server.start();
  await server.createDatabase('test');

  const url = `postgres://postgres:postgres@localhost:${PORT}/test`;
  const pool = new pg.Pool({ connectionString: url });
  await migrate(pool);
  await seed(pool, { seed: 7, count: 420, now: new Date() });
  await pool.end();
  process.env.TEST_DATABASE_URL = url;

  return async () => {
    await server.stop();
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  };
}
