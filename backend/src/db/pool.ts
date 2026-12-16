import pg from 'pg';
import { config } from '../config.js';

// numeric/bigint come back as strings by default; the API wants numbers.
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (v) => Number(v));
pg.types.setTypeParser(pg.types.builtins.INT8, (v) => Number(v));

export function createPool(connectionString = config.databaseUrl): pg.Pool {
  return new pg.Pool({ connectionString, max: 10 });
}

export const pool = createPool();
