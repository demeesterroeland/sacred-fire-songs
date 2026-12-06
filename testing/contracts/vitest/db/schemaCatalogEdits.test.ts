import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Story 6.2.21 (#524): the fresh-install script must carry the catalog edit markers, the
 * trigger, the export and the clear function of migration
 * 20261112160000_protect_catalog_app_edits.sql, unchanged. The export was last
 * redefined by 20261206120100_pat_session_guards.sql (Story 8.1.3, #709: token sessions refused), the clear function
 * by 20261206170000_suspended_definer_write_guard.sql (#717: suspended accounts refused).
 * Runtime role/trigger enforcement lives in pgTAP (songs.test.sql).
 */
const normalize = (sql: string) =>
  sql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .replace(/\s+/g, ' ')
    .toLowerCase();

const schema = normalize(readFileSync(join(process.cwd(), 'docs/design/db-schema.sql'), 'utf8'));
const migration = normalize(
  readFileSync(join(process.cwd(), 'supabase/migrations/20261112160000_protect_catalog_app_edits.sql'), 'utf8')
);

// Latest definition of each function: a later migration replaces an earlier one.
const patGuards = normalize(
  readFileSync(join(process.cwd(), 'supabase/migrations/20261206120100_pat_session_guards.sql'), 'utf8')
);
// Migration 20261206170000 (#717) added the suspension check to fn_clear_catalog_edit.
const suspensionGuard = normalize(
  readFileSync(join(process.cwd(), 'supabase/migrations/20261206170000_suspended_definer_write_guard.sql'), 'utf8')
);
const latestMigration: Record<string, string> = {
  fn_track_catalog_edit: migration,
  fn_catalog_edits_export: patGuards,
  fn_clear_catalog_edit: suspensionGuard,
};

const fn = (sql: string, name: string) =>
  sql.match(new RegExp(`create or replace function public\\.${name}\\([\\s\\S]*?\\$\\$;`))?.[0];
const trigger = (sql: string, table: string) =>
  sql.match(new RegExp(`create trigger trg_track_catalog_edit before insert or update on public\\.${table}[^;]*;`))?.[0];

describe('db-schema.sql: catalog edit markers (Story 6.2.21)', () => {
  it.each(['compositions', 'song_versions'])('%s has the three marker columns', (table) => {
    const create = schema.match(new RegExp(`create table public\\.${table} \\([\\s\\S]*?\\);`))?.[0] ?? '';
    expect(create).toContain('edited_in_app boolean not null default false');
    expect(create).toContain('edited_at timestamptz');
    expect(create).toContain("edited_fields text[] not null default '{}'");
  });

  it.each(['fn_track_catalog_edit', 'fn_catalog_edits_export', 'fn_clear_catalog_edit'])(
    '%s matches the migration and pins search_path',
    (name) => {
      const inSchema = fn(schema, name);
      expect(inSchema).toMatch(/^create or replace function/i);
      expect(inSchema).toEqual(fn(latestMigration[name], name));
      expect(inSchema).toContain("set search_path = ''");
    }
  );

  it.each(['compositions', 'song_versions'])('the %s trigger tracks the same columns as the migration', (table) => {
    expect(trigger(schema, table)).toMatch(/^create trigger/i);
    expect(trigger(schema, table)).toEqual(trigger(migration, table));
  });

  it('carries the catalog edit execute grants and revokes from the migration', () => {
    for (const sql of [schema, migration]) {
      expect(sql).toContain('revoke all on function public.fn_catalog_edits_export() from public, anon, service_role;');
      expect(sql).toContain('grant execute on function public.fn_catalog_edits_export() to authenticated;');
      expect(sql).toContain(
        'revoke all on function public.fn_clear_catalog_edit(text, uuid, timestamptz) from public, anon, service_role;'
      );
      expect(sql).toContain('grant execute on function public.fn_clear_catalog_edit(text, uuid, timestamptz) to authenticated;');
      expect(sql).not.toMatch(
        /grant execute on function public\.fn_(catalog_edits_export|clear_catalog_edit)\([^)]*\) to [^;]*service_role/
      );
      expect(sql).toContain('revoke all on function public.fn_track_catalog_edit() from public, anon, authenticated, service_role;');
      expect(sql).not.toMatch(/grant execute on function public\.fn_track_catalog_edit\(\)/);
    }
  });
});
