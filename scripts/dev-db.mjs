// Starts a local PostgreSQL without Docker or a system install, using the
// `embedded-postgres` binaries. Data lives in .data/pg and survives restarts.
//
//   npm run db:start        # keep this terminal open (Ctrl+C stops the server)
//
// Prefer Docker? `docker compose up -d db` gives the same server on the same port.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import EmbeddedPostgres from 'embedded-postgres';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const databaseDir = path.join(root, '.data', 'pg');
const port = Number(process.env.DEV_DB_PORT ?? 5433);
const dbName = 'homeplatform';

const pg = new EmbeddedPostgres({
  databaseDir,
  user: 'postgres',
  password: 'postgres',
  port,
  persistent: true,
  // Without this a Windows host picks its ANSI code page (WIN1252) and rejects Cyrillic text.
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
  onLog: () => {},
  onError: (e) => console.error(String(e).trim()),
});

if (!existsSync(path.join(databaseDir, 'PG_VERSION'))) {
  console.log('Initialising a new database cluster in', databaseDir);
  await pg.initialise();
}
await pg.start();
try {
  await pg.createDatabase(dbName);
  console.log(`Created database "${dbName}".`);
} catch {
  // already exists
}
console.log(`PostgreSQL is ready: postgres://postgres:postgres@localhost:${port}/${dbName}`);
console.log('Press Ctrl+C to stop.');

let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  await pg.stop();
  process.exit(0);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
setInterval(() => {}, 1 << 30); // keep the process alive
