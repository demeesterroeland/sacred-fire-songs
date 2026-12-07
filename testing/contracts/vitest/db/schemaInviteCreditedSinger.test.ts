import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Story 3.6.7 (#674): the fresh-install script carries migration 20261206220000_invite_credited_singer.sql
 * with the same table, functions and grants. Runtime behaviour lives in the @seed scenarios
 * (invite-credited-singer.feature) and pgTAP (invite_credited_singer.test.sql).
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
const migration = normalise(read('supabase/migrations/20261206220000_invite_credited_singer.sql'));

// Story 3.6.12 (#847) redefined the deciding function: the script carries that newest definition.
const redefined: Record<string, string> = {
  fn_process_singer_invite: normalise(read('supabase/migrations/20261207010000_no_new_links_to_suspended_accounts.sql')),
};

const fn = (sql: string, name: string) => sql.match(new RegExp(`create or replace function public\\.${name}\\([\\s\\S]*?\\$\\$;`))?.[0];

describe('db-schema.sql: invite a credited singer (Story 3.6.7)', () => {
  it.each(['fn_process_singer_invite', 'fn_finish_singer_invite', 'own_recording_singer_invited'])(
    '%s matches the migration, is SECURITY DEFINER and pins search_path',
    (name) => {
      const inSchema = fn(schema, name);
      expect(inSchema, name).toMatch(/^create or replace function/);
      expect(inSchema).toBe(fn(redefined[name] ?? migration, name));
      expect(inSchema).toContain('security definer');
      expect(inSchema).toContain("set search_path = ''");
    }
  );

  it('keeps the record out of reach of every API role and guards it for suspended members', () => {
    expect(schema).toContain('alter table public.singer_invitations enable row level security;');
    expect(schema).toContain('revoke all on table public.singer_invitations from public, anon, authenticated, service_role;');
    expect(schema).toContain("select public.fn_suspension_write_guard_policies('public.singer_invitations');");
    expect(schema).not.toMatch(/create policy [^;]* on public\.singer_invitations/);
    expect(schema).not.toMatch(/grant [^;]* on (table )?public\.singer_invitations/);
  });

  it('lets only trusted server code decide and finish an invitation; members only read their own status', () => {
    expect(schema).toContain('revoke all on function public.fn_process_singer_invite(uuid, uuid, boolean) from public, anon, authenticated;');
    expect(schema).toContain('grant execute on function public.fn_process_singer_invite(uuid, uuid, boolean) to service_role;');
    expect(schema).toContain('revoke all on function public.fn_finish_singer_invite(uuid, boolean) from public, anon, authenticated;');
    expect(schema).toContain('grant execute on function public.fn_finish_singer_invite(uuid, boolean) to service_role;');
    expect(schema).toContain('revoke all on function public.own_recording_singer_invited(uuid[]) from public, anon;');
    expect(schema).toContain('grant execute on function public.own_recording_singer_invited(uuid[]) to authenticated;');
  });

  it('enforces the limits with locks, not a read-then-write counter', () => {
    const body = fn(schema, 'fn_process_singer_invite') ?? '';
    expect(body).toContain("pg_advisory_xact_lock(hashtextextended('sfs.singer_invite.member:'");
    expect(body).toContain("pg_advisory_xact_lock(hashtextextended('sfs.singer_invite.address:'");
    expect(body.indexOf('singer_invite.member:')).toBeLessThan(body.indexOf('singer_invite.address:'));
    expect(body).toContain("interval '30 days'");
    expect(body).toContain('c_daily_limit constant integer := 5');
  });

  it('forgets the records of a deleted account, never blocks the deletion, and indexes the foreign keys', () => {
    const inSchema = fn(schema, 'fn_forget_singer_invitations');
    expect(inSchema).toBe(fn(migration, 'fn_forget_singer_invitations'));
    expect(inSchema).toContain('security definer');
    expect(inSchema).toContain("set search_path = ''");
    expect(inSchema).toContain('exception when others then raise warning');
    expect(schema).toContain('revoke all on function public.fn_forget_singer_invitations() from public, anon, authenticated;');
    expect(schema).toContain('create trigger trg_forget_singer_invitations after delete on public.profiles for each row execute function public.fn_forget_singer_invitations();');
    expect(schema).toContain('inviter_id uuid references public.profiles(id) on delete cascade');
    expect(schema).toContain('create index if not exists idx_singer_invitations_recording on public.singer_invitations (recording_id) where recording_id is not null;');
  });

  it('accepts one plain address only and compares mailboxes without the plus tag', () => {
    const body = fn(schema, 'fn_process_singer_invite') ?? '';
    expect(body).toContain("a-z0-9.!#$%&''*+/=?^_{|}~-");
    expect(body).toContain("regexp_replace(v_email, '\\+[^@]*@', '@')");
    expect(schema).toContain("email_key text generated always as (regexp_replace(email_norm, '\\+[^@]*@', '@')) stored");
    // the member lookup and the exact address are not touched by the tag rule
    expect(body).toContain('lower(btrim(u.email)) = v_email');
  });
});
