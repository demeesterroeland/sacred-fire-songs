/**
 * What the Background of song.feature promises about the seeded database (#879); three admin features share the
 * accounts. Reads through the scenario's rolled-back connection; each check fails with the names of what is missing.
 */
import assert from 'node:assert/strict';
import { seedDb } from './db';
import { seededSongs } from './seededSongs';

const HINT = 'Run: npx supabase db reset';

export interface SeededAccount {
  email: string;
  role: string;
}

export async function checkSeededAccounts(accounts: SeededAccount[]): Promise<void> {
  const db = await seedDb();
  const { rows } = await db.query<SeededAccount>(
    `SELECT p.email, p.role::text AS role FROM public.profiles p JOIN auth.users u ON u.id = p.id AND u.email = p.email WHERE p.email = ANY($1)`,
    [accounts.map((a) => a.email)]
  );
  const roles = new Map(rows.map((r) => [r.email, r.role]));
  const problems = accounts
    .filter((a) => roles.get(a.email) !== a.role)
    .map((a) => (roles.has(a.email) ? `${a.email} has role ${roles.get(a.email)}, not ${a.role}` : `${a.email} is missing`));
  assert.ok(problems.length === 0, `seeded accounts: ${problems.join('; ')}. ${HINT}`);
}

export async function checkCategoryParents(names: string[]): Promise<void> {
  const db = await seedDb();
  const { rows } = await db.query<{ name: string }>('SELECT name FROM public.categories WHERE parent_id IS NULL');
  const found = new Set(rows.map((r) => r.name));
  const missing = names.filter((name) => !found.has(name));
  assert.ok(missing.length === 0, `parent categories missing from the database: ${missing.join(', ')}. ${HINT}`);
}

/** The anchor songs are checked by `seededSongs` itself. */
export async function checkSeededSongs(fewest: number): Promise<void> {
  const { length } = await seededSongs();
  assert.ok(length >= fewest, `the database has ${length} songs, expected at least ${fewest}. ${HINT}`);
}
