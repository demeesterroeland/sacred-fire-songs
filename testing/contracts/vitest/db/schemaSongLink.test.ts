import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Story 6.2.9 (#512): the fresh-install script carries migration 20261112120000_link_song_as_version.sql
 * with the same tables, functions and grants.
 * Runtime RLS and linking checks live in pgTAP (link_suggestions.test.sql, songbooks.test.sql).
 */
const normalise = (sql: string) =>
  sql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .replace(/\s+/g, ' ')
    .toLowerCase();

const schema = normalise(readFileSync(join(process.cwd(), 'docs/design/db-schema.sql'), 'utf8'));
// The migration keeps the table names of its time; migration 20261124120000 (#573) renamed setlist -> playlist and
// recreated both functions, so the old text is compared with the renamed words.
const migration = normalise(
  readFileSync(join(process.cwd(), 'supabase/migrations/20261112120000_link_song_as_version.sql'), 'utf8').replaceAll(
    'setlist',
    'playlist'
  )
);

// Migration 20261124150000 (#598) moved the body of fn_link_song_as_version into fn_link_song_as_version_core and left a
// wrapper; migration 20261206170000 (#717) added the suspension check and 20261206200000 (#808)
// the token session guard, so the last one holds the newest text.
const tokenGuard = normalise(
  readFileSync(join(process.cwd(), 'supabase/migrations/20261206200000_song_link_pat_guard.sql'), 'utf8')
);
const CHANGED_LATER = new Set(['fn_link_song_as_version']);

const fn = (sql: string, name: string) => sql.match(new RegExp(`create or replace function public\\.${name}\\([\\s\\S]*?\\$\\$;`))?.[0];

const FUNCTIONS = [
  'fn_assert_can_link_song',
  'fn_merge_song_names',
  'fn_song_link_summary',
  'fn_preview_song_link',
  'fn_link_song_as_version',
  'fn_song_id_for_catalog_slug',
];

describe('db-schema.sql: link a song as a version (Story 6.2.9)', () => {
  it.each(['composition_redirects', 'song_link_audit'])('%s exists with row-level security', (table) => {
    expect(schema).toContain(`create table if not exists public.${table} (`);
    expect(schema).toContain(`alter table public.${table} enable row level security`);
  });

  it.each(FUNCTIONS)('%s matches the migration and pins search_path', (name) => {
    const inSchema = fn(schema, name);
    expect(inSchema, name).toMatch(/^create or replace function/i);
    expect(inSchema).toBe(fn(CHANGED_LATER.has(name) ? tokenGuard : migration, name));
    expect(inSchema).toContain("set search_path = ''");
  });

  it('carries the link function and table grants/revokes from the migration', () => {
    for (const name of ['fn_link_song_as_version', 'fn_preview_song_link']) {
      expect(schema).toContain(`revoke all on function public.${name}(uuid, uuid) from public, anon, service_role;`);
      expect(schema).toContain(`grant execute on function public.${name}(uuid, uuid) to authenticated;`);
      expect(schema).not.toContain(`grant execute on function public.${name}(uuid, uuid) to authenticated, service_role;`);
    }
    expect(schema).toContain('revoke all on function public.fn_assert_can_link_song(uuid, uuid) from public, anon, authenticated;');
    expect(schema).toContain('revoke insert, update, delete, truncate on public.composition_redirects from anon, authenticated;');
    expect(schema).toContain('revoke insert, update, delete, truncate on public.song_link_audit from anon, authenticated;');
  });
});
