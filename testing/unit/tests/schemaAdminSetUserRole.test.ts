import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Story 3.6.4 (#277): the fresh-install script must carry the audit log, admin_set_user_role and
 * the stricter profile guard of migration 20261205100000_admin_set_user_role.sql, unchanged.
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

const fn = (sql: string, name: string) =>
  sql.match(new RegExp(`create or replace function public\\.${name}\\([\\s\\S]*?\\$\\$;`))?.[0];

describe('db-schema.sql: admin role change (Story 3.6.4)', () => {
  it.each(['admin_set_user_role', 'fn_guard_profile_fields'])('%s matches the migration', (name) => {
    expect(fn(schema, name)).toBeDefined();
    expect(fn(schema, name)).toEqual(fn(migration, name));
  });

  it('creates the audit log with admin-only read access', () => {
    for (const sql of [schema, migration]) {
      expect(sql).toContain('create table if not exists public.admin_audit_log');
      expect(sql).toContain('alter table public.admin_audit_log enable row level security');
      expect(sql).toContain('revoke all on public.admin_audit_log from public, anon, authenticated');
      expect(sql).toContain('grant select on public.admin_audit_log to authenticated');
      expect(sql).toContain('using ((select public.fn_is_admin()))');
    }
    // Nobody writes through the API: no INSERT/UPDATE/DELETE policy or grant.
    expect(migration).not.toMatch(/create policy "[^"]*" on public\.admin_audit_log for (insert|update|delete|all)/);
    expect(migration).not.toMatch(/grant (insert|update|delete)[^;]*admin_audit_log/);
  });

  it('re-checks the caller, the own role and the last active admin', () => {
    const body = fn(migration, 'admin_set_user_role') ?? '';
    expect(body).toContain('security definer');
    expect(body).toContain('not public.fn_is_admin()');
    expect(body).toContain('target_user = caller');
    expect(body).toContain("'at least one active admin is required'");
    expect(body).toContain("insert into public.admin_audit_log");
  });

  it('takes the lock before the admin check, so a concurrently demoted caller is refused', () => {
    const body = fn(migration, 'admin_set_user_role') ?? '';
    const lock = body.indexOf('pg_advisory_xact_lock');
    expect(lock).toBeGreaterThan(-1);
    expect(lock).toBeLessThan(body.indexOf('not public.fn_is_admin()'));
  });

  it('refuses the legacy musician role', () => {
    expect(fn(migration, 'admin_set_user_role')).toContain("new_role = 'musician'");
  });

  it('is executable by signed-in callers only', () => {
    for (const sql of [schema, migration]) {
      expect(sql).toContain('revoke all on function public.admin_set_user_role(uuid, public.user_role) from public, anon, service_role');
      expect(sql).toContain('grant execute on function public.admin_set_user_role(uuid, public.user_role) to authenticated');
    }
  });

  it('refuses every role change through a plain profile UPDATE, admins included', () => {
    const guard = fn(migration, 'fn_guard_profile_fields') ?? '';
    expect(guard).toContain('if new.role is distinct from old.role then');
    expect(guard).not.toContain('fn_is_admin');
  });
});
