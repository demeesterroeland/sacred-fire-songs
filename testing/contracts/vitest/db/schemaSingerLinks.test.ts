import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Stories 3.6.12 (#847) and 4.6.10 (#848): the fresh-install script carries migrations 20261207010000 and
 * 20261207020000. Runtime behaviour lives in the @seed scenarios and the pgTAP files of both stories.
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
const guards = normalise(read('supabase/migrations/20261207010000_no_new_links_to_suspended_accounts.sql'));
const notices = normalise(read('supabase/migrations/20261207020000_notify_linked_singer.sql'));

const fn = (sql: string, name: string) => sql.match(new RegExp(`create or replace function public\\.${name}\\([\\s\\S]*?\\$\\$;`))?.[0];

describe('db-schema.sql: singer links and suspended accounts, singer notifications', () => {
  it.each([
    ['search_users_for_sharing', guards],
    ['fn_require_active_account', guards],
    ['fn_guard_singer_link', guards],
    ['fn_guard_recording_share', guards],
    ['fn_notify_added_as_singer', notices],
  ])('%s matches the migration, once', (name, migration) => {
    expect(fn(schema, name), name).toMatch(/^create or replace function/);
    expect(fn(schema, name)).toBe(fn(migration, name));
    expect(schema.split(`create or replace function public.${name}(`)).toHaveLength(2);
  });

  // Every function these migrations create or replace, with who may not and who may execute it. The
  // privileges of the replaced ones come from earlier migrations; a fresh install needs them too.
  it.each([
    ['search_users_for_sharing(text)', 'public, anon', 'authenticated, service_role'],
    ['fn_require_active_account(uuid)', 'public, anon, authenticated', null],
    ['fn_guard_singer_link()', 'public, anon, authenticated', null],
    ['fn_guard_recording_share()', 'public, anon, authenticated', null],
    ['fn_notify_added_as_singer()', 'public, anon, authenticated', null],
    ['fn_link_credited_recordings(uuid)', 'public, anon, authenticated', 'service_role'],
    ['fn_process_singer_invite(uuid, uuid, boolean)', 'public, anon, authenticated', 'service_role'],
    ['fn_restore_credited_recordings(uuid, text)', 'public, anon, authenticated', 'service_role'],
  ])('keeps the privileges of %s, after its definition', (signature, revoked, granted) => {
    const created = schema.indexOf(`create or replace function public.${signature.split('(')[0]}(`);
    expect(created).toBeGreaterThan(-1);
    expect(schema.indexOf(`revoke all on function public.${signature} from ${revoked};`)).toBeGreaterThan(created);
    if (granted) {
      expect(schema.indexOf(`grant execute on function public.${signature} to ${granted};`)).toBeGreaterThan(created);
    }
  });

  it('defines the member search after the status column it reads', () => {
    expect(schema.indexOf("add column if not exists status text not null default 'active'")).toBeLessThan(
      schema.indexOf('create or replace function public.search_users_for_sharing(')
    );
  });

  it.each([
    'create trigger trg_guard_singer_link before insert or update of singer_profile_id on public.user_recordings',
    'create trigger trg_guard_recording_share before insert or update of recording_id, shared_with_user_id on public.recording_shares',
    'create trigger trg_notify_added_as_singer after update on public.user_recordings referencing old table as old_rows new table as new_rows',
    'create trigger trg_notify_added_as_singer_on_insert after insert on public.user_recordings referencing new table as new_rows',
    "'credited_singer_linked', 'added_as_singer'))",
    'create table if not exists public.singer_notice_log',
    'revoke all on table public.singer_notice_log from public, anon, authenticated, service_role;',
    'create table if not exists public.singer_notice_recordings',
    'revoke all on table public.singer_notice_recordings from public, anon, authenticated, service_role;',
    "select public.fn_suspension_write_guard_policies('public.singer_notice_log');",
  ])('carries: %s', (statement) => {
    expect(schema).toContain(statement);
  });

  it('extends the notification type rule without a moment without it', () => {
    expect(notices).toMatch(/alter table public\.notifications drop constraint if exists notifications_type_check, add constraint notifications_type_check check [^;]* not valid;/);
    expect(notices).toContain('alter table public.notifications validate constraint notifications_type_check;');
  });
});
