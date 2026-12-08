import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Rules that live in the source text of a function and that no query can show at runtime: a lock taken before a
 * check, so two requests cannot both pass it. They are read from docs/design/db-schema.sql, which is generated from
 * the migrations (#821), so they describe the function the migrations really build.
 * Everything that can be asked of the database (grants, row-level security, search_path, behaviour) is a pgTAP test:
 * supabase/tests/database/.
 */
const schema = readFileSync(join(process.cwd(), 'docs/design/db-schema.sql'), 'utf8');

/** The text of CREATE FUNCTION public.<name>(...) up to the end of its body. */
function functionSource(name: string): string {
  const start = schema.indexOf(`CREATE FUNCTION public.${name}(`);
  if (start === -1) return '';
  const body = /\n    AS (\$[A-Za-z_]*\$)\n/.exec(schema.slice(start));
  if (!body) return '';
  const bodyStart = start + body.index + body[0].length;
  return schema.slice(start, schema.indexOf(`${body[1]}`, bodyStart) + body[1].length);
}

describe('db-schema.sql: functions that serialise concurrent requests', () => {
  it('admin_set_user_role takes its lock before it checks who the caller is', () => {
    const source = functionSource('admin_set_user_role');
    const lock = source.indexOf('pg_advisory_xact_lock');
    const authorisation = source.indexOf('NOT public.fn_is_admin()');
    expect(lock).toBeGreaterThan(-1);
    expect(authorisation).toBeGreaterThan(lock);
    expect(source).toContain("'At least one active admin is required'");
  });

  it.each(['fn_suggest_song_link', 'fn_reopen_song_link_suggestion'])('%s locks the open-suggestion limit of the suggester', (name) => {
    const source = functionSource(name);
    expect(source).toContain('pg_advisory_xact_lock(hashtext(\'song_link_suggestions:\'');
    expect(source).toContain("status = 'open'");
  });

  it('fn_process_singer_invite locks the member, then the mailbox, and counts only after both locks', () => {
    const source = functionSource('fn_process_singer_invite');
    const member = source.indexOf("pg_advisory_xact_lock(hashtextextended('sfs.singer_invite.member:'");
    const address = source.indexOf("pg_advisory_xact_lock(hashtextextended('sfs.singer_invite.address:'");
    expect(member).toBeGreaterThan(-1);
    expect(address).toBeGreaterThan(member);
    // the daily limit is counted after the member lock, the 30-day rule after the mailbox lock
    expect(source.indexOf('>= c_daily_limit')).toBeGreaterThan(address);
    expect(source.indexOf('now() - c_retry_window')).toBeGreaterThan(address);
  });
});
