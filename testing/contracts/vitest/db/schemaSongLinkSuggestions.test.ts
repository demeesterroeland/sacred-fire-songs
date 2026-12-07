import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Story 6.2.26 / G1.5 (#598): the fresh-install script carries migration 20261124150000_song_link_suggestions.sql
 * with the same table, triggers, functions and grants.
 * Runtime RLS, suggestion lifecycle and reviewer guards live in pgTAP (link_suggestions.test.sql).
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
const migration = normalise(read('supabase/migrations/20261124150000_song_link_suggestions.sql'));
// Migration 20261124180000 (gatekeepers suggest too) replaced six of the functions: it holds their newer text.
const followUp = normalise(read('supabase/migrations/20261124180000_gatekeepers_suggest_links.sql'));
const REPLACED_LATER = new Set([
  'fn_suggest_song_link',
  'fn_link_song_as_version_core',
  'fn_decline_song_link_suggestion',
  'fn_open_song_link_suggestion_count',
  'fn_preview_song_link_suggestion',
  'fn_accept_song_link_suggestion',
]);

// Migration 20261206170000 (#717) added the suspension check to the functions that write: it holds their newest text.
const suspensionGuard = normalise(read('supabase/migrations/20261206170000_suspended_definer_write_guard.sql'));
const GUARDED_LATER = new Set([
  'fn_suggest_song_link',
  'fn_withdraw_song_link_suggestion',
  'fn_decline_song_link_suggestion',
  'fn_accept_song_link_suggestion',
  'fn_reopen_song_link_suggestion',
  'fn_link_song_as_version',
]);
// Migration 20261206200000 (#808) made these refuse a personal access token session: it holds their newest text.
const tokenGuard = normalise(read('supabase/migrations/20261206200000_song_link_pat_guard.sql'));
const TOKEN_GUARDED = new Set([
  'fn_link_song_as_version',
  'fn_accept_song_link_suggestion',
  'fn_decline_song_link_suggestion',
  'fn_reopen_song_link_suggestion',
]);
const latest = (name: string) => {
  if (TOKEN_GUARDED.has(name)) return tokenGuard;
  if (GUARDED_LATER.has(name)) return suspensionGuard;
  return REPLACED_LATER.has(name) ? followUp : migration;
};

const fn = (sql: string, name: string) => sql.match(new RegExp(`create or replace function public\\.${name}\\([\\s\\S]*?\\$\\$;`))?.[0];

const PUBLIC_FUNCTIONS = [
  ['fn_suggest_song_link', '(uuid, uuid, text)'],
  ['fn_withdraw_song_link_suggestion', '(uuid)'],
  ['fn_decline_song_link_suggestion', '(uuid, text)'],
  ['fn_preview_song_link_suggestion', '(uuid, boolean)'],
  ['fn_accept_song_link_suggestion', '(uuid, boolean)'],
  ['fn_reopen_song_link_suggestion', '(uuid)'],
  ['fn_open_song_link_suggestion_count', '()'],
  ['fn_link_song_as_version', '(uuid, uuid)'],
] as const;

const INTERNAL_FUNCTIONS = [
  ['fn_assert_can_review_link', '(uuid, uuid)'],
  ['fn_link_song_as_version_core', '(uuid, uuid, uuid)'],
  ['fn_close_link_suggestions_on_song_delete', '()'],
  ['fn_close_link_suggestions_on_visibility_change', '()'],
] as const;

describe('db-schema.sql: song link suggestions (Story 6.2.26)', () => {
  it('carries the song_link_suggestions DDL, RLS and SELECT-only grant from the migration', () => {
    expect(schema).toContain('create table if not exists public.song_link_suggestions (');
    expect(schema).toContain('alter table public.song_link_suggestions enable row level security');
    expect(schema).toContain('revoke all on public.song_link_suggestions from anon, authenticated;');
    expect(schema).toContain('grant select on public.song_link_suggestions to authenticated;');
    expect(schema).not.toMatch(/grant (insert|update|delete|all)[^;]* on public\.song_link_suggestions to/);
  });

  it('carries the notification types, audit column and unique open-pair index from the migration', () => {
    expect(schema).toContain("check (type in ('recording_shared', 'link_suggestion_accepted', 'link_suggestion_declined', 'credited_singer_linked', 'added_as_singer'))");
    expect(schema).toContain('suggestion_id uuid references public.song_link_suggestions(id) on delete set null');
    expect(schema).toContain("(least(source_id, target_id), greatest(source_id, target_id)) where status = 'open'");
  });

  it.each([...PUBLIC_FUNCTIONS, ...INTERNAL_FUNCTIONS].map(([name]) => name))(
    '%s matches the migration and pins search_path',
    (name) => {
      const inSchema = fn(schema, name);
      expect(inSchema, name).toMatch(/^create or replace function/i);
      expect(inSchema).toBe(fn(latest(name), name));
      expect(inSchema).toContain("set search_path = ''");
    }
  );

  it.each([...TOKEN_GUARDED])('%s refuses token sessions first and keeps the suspension check (#808)', (name) => {
    expect(fn(schema, name)).toMatch(/ begin perform public\.fn_refuse_pat_session\(\); if public\.fn_is_suspended\(\) then /);
  });

  it.each(PUBLIC_FUNCTIONS)('%s carries the authenticated-only execute grant from the migration', (name, args) => {
    expect(schema).toContain(`revoke all on function public.${name}${args} from public, anon, service_role;`);
    expect(schema).toContain(`grant execute on function public.${name}${args} to authenticated;`);
    expect(schema).not.toContain(`grant execute on function public.${name}${args} to authenticated, service_role;`);
  });

  it.each(INTERNAL_FUNCTIONS)('%s revokes execute from all API roles in db-schema.sql', (name, args) => {
    expect(schema).toContain(`revoke all on function public.${name}${args} from public, anon, authenticated, service_role;`);
    expect(schema).not.toContain(`grant execute on function public.${name}`);
  });

  it.each(['fn_suggest_song_link', 'fn_reopen_song_link_suggestion'])(
    '%s locks the per-suggester open-suggestion limit',
    (name) => {
      const body = fn(schema, name) ?? '';
      expect(body).toContain('pg_advisory_xact_lock');
      expect(body).toContain("status = 'open'");
    }
  );

  it('carries both composition triggers that close stale open suggestions', () => {
    expect(schema).toContain('before delete on public.compositions for each row execute function public.fn_close_link_suggestions_on_song_delete()');
    expect(schema).toContain(
      'after update of is_public on public.compositions for each row when (old.is_public is distinct from new.is_public) execute function public.fn_close_link_suggestions_on_visibility_change()'
    );
  });
});
