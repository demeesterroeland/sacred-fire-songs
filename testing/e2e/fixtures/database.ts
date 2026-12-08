import type pg from 'pg';
import { localClient } from '../../../scripts/db/lib/localDatabase.mjs';

/**
 * Direct database access for specs that arrange a Given or check a result against the stored rows (#838).
 * CI and local runs use the local Supabase database.
 */
const DATABASE_URL = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

export async function withDb<T>(fn: (db: pg.Client) => Promise<T>): Promise<T> {
  const db = localClient({ connectionString: DATABASE_URL });
  await db.connect();
  try {
    return await fn(db);
  } finally {
    await db.end();
  }
}

/**
 * One holder of `name` at a time, across workers (the desktop and mobile projects run in parallel). For tests
 * that write the same row. The lock goes when the connection closes, so a failed test cannot leave it behind.
 */
export function withDbLock<T>(name: string, fn: (db: pg.Client) => Promise<T>): Promise<T> {
  return withDb(async (db) => {
    await db.query('SELECT pg_advisory_lock(hashtext($1))', [name]);
    return fn(db);
  });
}
