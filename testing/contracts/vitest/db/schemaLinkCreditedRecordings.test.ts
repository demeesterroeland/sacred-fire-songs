import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Story 3.6.8 (#675): the fresh-install script carries migration 20261206210000_link_credited_recordings.sql
 * with the same functions, triggers, index and grants. Runtime behaviour lives in the @seed scenarios
 * (link-credited-recordings.feature) and pgTAP (link_credited_recordings.test.sql).
 */
const normalise = (sql: string) =>
  sql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .replace(/\s+/g, ' ')
    .toLowerCase();

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
const schema = normalise(read('docs/design/db-schema.sql'));
const migration = normalise(read('supabase/migrations/20261206210000_link_credited_recordings.sql'));

// Later migrations that redefined a function: the script carries the newest definition.
const redefined: Record<string, string> = {
  fn_link_credited_recordings: normalise(read('supabase/migrations/20261207010000_no_new_links_to_suspended_accounts.sql')),
  fn_restore_credited_recordings: normalise(read('supabase/migrations/20261207020000_notify_linked_singer.sql')),
};

const fn = (sql: string, name: string) => sql.match(new RegExp(`create or replace function public\\.${name}\\([\\s\\S]*?\\$\\$;`))?.[0];

describe('db-schema.sql: link credited recordings (Story 3.6.8)', () => {
  it.each(['fn_link_credited_recordings', 'fn_restore_credited_recordings', 'fn_on_auth_user_email_confirmed'])(
    '%s matches the migration and pins search_path',
    (name) => {
      const inSchema = fn(schema, name);
      expect(inSchema, name).toMatch(/^create or replace function/);
      expect(inSchema).toBe(fn(redefined[name] ?? migration, name));
      expect(inSchema).toContain('security definer');
      expect(inSchema).toContain("set search_path = ''");
      expect(inSchema).toContain("set lock_timeout = '2s'");
    }
  );

  it('keeps both functions away from the API roles; only trusted server code may link', () => {
    expect(schema).toContain('revoke all on function public.fn_link_credited_recordings(uuid) from public, anon, authenticated;');
    expect(schema).toContain('grant execute on function public.fn_link_credited_recordings(uuid) to service_role;');
    expect(schema).toContain('revoke all on function public.fn_restore_credited_recordings(uuid, text) from public, anon, authenticated;');
    expect(schema).toContain('grant execute on function public.fn_restore_credited_recordings(uuid, text) to service_role;');
    expect(schema).toContain('revoke all on function public.fn_on_auth_user_email_confirmed() from public, anon, authenticated;');
    expect(schema).not.toMatch(/grant execute on function public\.fn_on_auth_user_email_confirmed/);
  });

  it('links on confirmation only: an account created confirmed, or an e-mail going from unconfirmed to confirmed', () => {
    expect(schema).toContain(
      'create trigger on_auth_user_created_link_recordings after insert on auth.users for each row when (new.email_confirmed_at is not null) execute function public.fn_on_auth_user_email_confirmed()'
    );
    expect(schema).toContain(
      'create trigger on_auth_user_email_confirmed_link_recordings after update of email_confirmed_at on auth.users for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null) execute function public.fn_on_auth_user_email_confirmed()'
    );
  });

  it('only changes the singer profile and the stored address of a recording', () => {
    const body = fn(schema, 'fn_link_credited_recordings') ?? '';
    expect(body).toContain('set singer_profile_id = p_user_id, singer_email = null');
    expect(body).not.toMatch(/is_public|singer_consent_confirmed/);
  });

  it('carries the lookup index and the notification type', () => {
    expect(schema).toContain(
      'create index if not exists idx_user_recordings_credited_email on public.user_recordings (lower(btrim(singer_email))) where singer_profile_id is null and singer_email is not null'
    );
    expect(schema).toContain("'credited_singer_linked', 'added_as_singer'))");
    expect(migration).toContain("'credited_singer_linked'))");
  });
});
