import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Story 3.6.4 (#277): the fresh-install script must carry the audit log, admin_set_user_role and
 * the stricter profile guard of migration 20261205100000_admin_set_user_role.sql, unchanged.
 * admin_set_user_role was last redefined by 20261206170000_suspended_definer_write_guard.sql (#717: suspended
 * accounts refused, on top of the token-session guard of 20261206120100, Story 8.1.3, #709).
 * Runtime role-change, profile-guard and audit-log enforcement live in pgTAP (profiles.test.sql).
 */
const normalize = (sql: string) =>
  sql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .replace(/\s+/g, ' ')
    .toLowerCase();

const read = (path: string) => normalize(readFileSync(join(process.cwd(), path), 'utf8'));
const schema = read('docs/design/db-schema.sql');
const migration = read('supabase/migrations/20261205100000_admin_set_user_role.sql');
// Migration 20261206170000 (#717) added the suspension check on top of the token-session guard.
const suspensionGuard = read('supabase/migrations/20261206170000_suspended_definer_write_guard.sql');
// Latest definition of each function: a later migration replaces an earlier one.
const latestMigration: Record<string, string> = {
  admin_set_user_role: suspensionGuard,
  fn_guard_profile_fields: migration,
};

const fn = (sql: string, name: string) =>
  sql.match(new RegExp(`create or replace function public\\.${name}\\([\\s\\S]*?\\$\\$;`))?.[0];

describe('db-schema.sql: admin role change (Story 3.6.4)', () => {
  it.each(['admin_set_user_role', 'fn_guard_profile_fields'])('%s matches the migration', (name) => {
    expect(fn(schema, name)).toMatch(/^create or replace function/i);
    expect(fn(schema, name)).toEqual(fn(latestMigration[name], name));
  });

  it('carries the admin_audit_log DDL, RLS policy and read grants from the migration', () => {
    for (const sql of [schema, migration]) {
      expect(sql).toContain('create table if not exists public.admin_audit_log');
      expect(sql).toContain('alter table public.admin_audit_log enable row level security');
      expect(sql).toContain('revoke all on public.admin_audit_log from public, anon, authenticated');
      expect(sql).toContain('grant select on public.admin_audit_log to authenticated');
      expect(sql).toContain('using ((select public.fn_is_admin()))');
    }
  });

  it('carries the admin_set_user_role execute grants from the migration', () => {
    for (const sql of [schema, migration]) {
      expect(sql).toContain('revoke all on function public.admin_set_user_role(uuid, public.user_role) from public, anon, service_role');
      expect(sql).toContain('grant execute on function public.admin_set_user_role(uuid, public.user_role) to authenticated');
    }
  });

  it('pins search_path and serializes the last-active-admin check before authorization', () => {
    for (const sql of [schema, migration]) {
      const body = fn(sql, 'admin_set_user_role') ?? '';
      expect(body).toContain("set search_path = ''");
      expect(body).toContain("'at least one active admin is required'");
      const lock = body.indexOf('pg_advisory_xact_lock');
      expect(lock).toBeGreaterThan(-1);
      expect(lock).toBeLessThan(body.indexOf('not public.fn_is_admin()'));
    }
  });
});
