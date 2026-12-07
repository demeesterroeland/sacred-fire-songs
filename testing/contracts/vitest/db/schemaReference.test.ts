import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { formatSchema } from '../../../../scripts/db/lib/schemaDump.mjs';
import { compareSchemaText, rewriteStackConfig, schemaDiffMessage } from '../../../../scripts/db/lib/throwawayStack.mjs';

// Issue #821: docs/design/db-schema.sql is generated from the migrations (npm run db:schema).
// These tests cover the pure formatting step on a pg_dump excerpt; the real generation and the CI comparison are
// covered by testing/bdd/features/cicd/schema-reference.feature.

const dump = readFileSync(join(process.cwd(), 'testing/fixtures/db/pg-dump-excerpt.sql'), 'utf8');
const out = formatSchema(dump);

/** The text under one section heading ("-- Table public.songbooks"), up to the next heading. */
function section(text: string, title: string): string {
  const parts = text.split(/^-- -{20,}\n-- (.+)\n-- -{20,}\n/m);
  const at = parts.indexOf(title);
  return at === -1 ? '' : parts[at + 1];
}
const sectionTitles = (text: string) => text.split(/^-- -{20,}\n-- (.+)\n-- -{20,}\n/m).filter((_, i) => i % 2 === 1);
const count = (text: string, needle: string) => text.split(needle).length - 1;

describe('formatSchema: header and run-specific lines', () => {
  it('opens with a "generated, do not edit" header that names the command and the migrations', () => {
    const head = out.split('\n').slice(0, 20).join('\n');
    expect(head).toContain('GENERATED FILE. DO NOT EDIT BY HAND.');
    expect(head).toContain('npm run db:schema');
    expect(head).toContain('supabase/migrations/');
  });

  it('says that platform default grants are left out, so a real database can grant more, and that row-level security protects the rows', () => {
    const head = out.slice(0, out.indexOf('\n-- ----'));
    const text = head.replace(/^-- ?/gm, '').replace(/\s+/g, ' ');
    expect(text).toMatch(/default (grants|privileges) of the platform are left out/i);
    expect(text).toMatch(/only the grants and revokes (that )?our migrations make/i);
    expect(text).toMatch(/real database can (give|have|grant) a role more privileges/i);
    expect(text).toMatch(/anon.* (INSERT|write)/i);
    expect(text).toMatch(/row-level security.*(protects|boundary)/i);
    expect(text).toMatch(/never read a missing GRANT as no access/i);
  });

  it('does not offer TRUNCATE as a right a real database may have: a migration revokes what row-level security does not guard', () => {
    const head = out.slice(0, out.indexOf('\n-- ----'));
    const text = head.replace(/^-- ?/gm, '').replace(/\s+/g, ' ');
    expect(text).not.toMatch(/DELETE and TRUNCATE/);
    expect(text).toMatch(/TRUNCATE, REFERENCES, TRIGGER and MAINTAIN.*revoke.*anon and authenticated/i);
  });

  it('says which objects the file shows in the Supabase-managed schemas and that the build fails for anything else', () => {
    const head = out.slice(0, out.indexOf('\n-- ----'));
    const text = head.replace(/^-- ?/gm, '').replace(/\s+/g, ' ');
    expect(text).toMatch(/SCOPE: .*our policies and triggers on auth and storage/);
    expect(text).toMatch(/storage buckets and extensions that the migrations create/);
    expect(text).toMatch(/the build fails when a migration changes anything else there/i);
  });

  it('names what the check does not see, and promises no more than it does', () => {
    const head = out.slice(0, out.indexOf('\n-- ----'));
    const text = head.replace(/^-- ?/gm, '').replace(/\s+/g, ' ');
    expect(text).not.toMatch(/never passes the check unseen/);
    expect(text).toMatch(/NOT CHECKED: .*role memberships and role settings/);
    expect(text).toMatch(/NOT CHECKED: .*revoked default privileges/);
    expect(text).toMatch(/NOT CHECKED: .*dropped schema, publication or role/);
    expect(text).toMatch(/NOT CHECKED: .*objects in other existing schemas/);
  });

  it('names the PostgreSQL major version but no minor version or date', () => {
    expect(out).toContain('PostgreSQL 17');
    expect(out).not.toMatch(/17\.6/);
    expect(out).not.toMatch(/Dumped (from|by)/);
  });

  it('drops the restrict tokens that pg_dump writes with a new random value on every run', () => {
    expect(out).toContain('CREATE TABLE public.songbooks');
    expect(out).not.toMatch(/\\(un)?restrict/);
    expect(out).not.toContain('Zk3xQ9exampleToken');
  });

  it('drops session settings, the schema creation and the default privileges of the platform', () => {
    expect(out).toContain('CREATE TYPE public.user_role');
    expect(out).not.toMatch(/^SET /m);
    expect(out).not.toContain('set_config');
    expect(out).not.toContain('CREATE SCHEMA public');
    expect(out).not.toContain('DEFAULT PRIVILEGES');
  });

  it('has no trailing whitespace, no run of blank lines and ends with exactly one newline', () => {
    expect(out).not.toMatch(/[ \t]+$/m);
    expect(out).not.toMatch(/\n{4,}/);
    expect(out.endsWith('\n')).toBe(true);
    expect(out.endsWith('\n\n')).toBe(false);
  });
});

describe('formatSchema: grouped per object', () => {
  it('puts a table, its constraints, indexes, policies, row security and grants in one section, in that order', () => {
    const songbooks = section(out, 'Table public.songbooks');
    const order = [
      'CREATE TABLE public.songbooks',
      'ADD CONSTRAINT songbooks_pkey',
      'ADD CONSTRAINT songbooks_owner_fkey',
      'CREATE INDEX idx_songbooks_title',
      'ENABLE ROW LEVEL SECURITY',
      'CREATE POLICY "Songbooks are readable"',
      'GRANT SELECT ON TABLE public.songbooks TO anon',
    ].map((needle) => songbooks.indexOf(needle));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('keeps the triggers, column comments and column grants of a table with that table', () => {
    const profiles = section(out, 'Table public.profiles');
    expect(profiles).toContain('CREATE TRIGGER trg_guard_profile_fields');
    expect(profiles).toContain("COMMENT ON COLUMN public.profiles.role IS 'Changes only through admin_set_user_role.';");
    expect(profiles).toContain('GRANT SELECT(role) ON TABLE public.profiles TO anon;');
    expect(profiles).not.toContain('songbooks');
  });

  it('gives views, types, functions and the schema grants their own sections', () => {
    expect(section(out, 'View public.public_profiles')).toContain('CREATE VIEW public.public_profiles');
    expect(section(out, 'Type public.user_role')).toContain('CREATE TYPE public.user_role AS ENUM');
    expect(section(out, 'Schema public')).toContain('GRANT USAGE ON SCHEMA public TO anon;');
  });

  it('puts a function with its grants and its comment, each function once', () => {
    const fn = section(out, 'Function public.fn_is_suspended()');
    expect(fn).toContain('CREATE FUNCTION public.fn_is_suspended()');
    expect(fn).toContain('REVOKE ALL ON FUNCTION public.fn_is_suspended() FROM PUBLIC;');
    expect(fn).toContain('GRANT ALL ON FUNCTION public.fn_is_suspended() TO authenticated;');
    expect(fn).toContain("COMMENT ON FUNCTION public.fn_is_suspended() IS 'True for a suspended account.';");
    expect(count(out, 'CREATE FUNCTION public.fn_is_suspended()')).toBe(1);
  });

  it('lists types, functions, tables and views alphabetically', () => {
    const titles = sectionTitles(out);
    const functions = titles.filter((t) => t.startsWith('Function '));
    expect(functions).toEqual(['Function public.admin_note(text)', 'Function public.fn_is_suspended()', 'Function public.handle_new_user()']);
    const tables = titles.filter((t) => t.startsWith('Table '));
    expect(tables).toEqual(['Table public.profiles', 'Table public.songbooks']);
  });

  it('writes every statement exactly once', () => {
    for (const needle of ['CREATE TABLE public.profiles', 'CREATE INDEX idx_songbooks_title', 'CREATE POLICY "Songbooks are readable"', 'ADD CONSTRAINT profiles_pkey']) {
      expect(count(out, needle)).toBe(1);
    }
  });

  it('gives the same file whatever order pg_dump wrote the objects in', () => {
    const [preamble, ...blocks] = dump.split(/(?=^--\n-- Name: )/m);
    expect(formatSchema([preamble, ...blocks.reverse()].join(''))).toBe(out);
  });
});

describe('formatSchema: Supabase-managed schemas', () => {
  it('keeps our policies on storage.objects', () => {
    const objects = section(out, 'Managed table storage.objects');
    expect(objects).toContain('CREATE POLICY "Allow public read access to avatars" ON storage.objects');
  });

  it('keeps our trigger on auth.users, which runs one of our functions', () => {
    const users = section(out, 'Managed table auth.users');
    expect(users).toContain('CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users');
  });

  it('leaves out the tables, triggers and row security that Supabase itself manages', () => {
    expect(out).not.toContain('CREATE TABLE auth.users');
    expect(out).not.toContain('update_objects_updated_at');
    expect(out).not.toContain('ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY');
  });

  it('lists the managed tables after the tables of the application, alphabetically', () => {
    const titles = sectionTitles(out);
    expect(titles.slice(-2)).toEqual(['Managed table auth.users', 'Managed table storage.objects']);
  });
});

describe('rewriteStackConfig: the throwaway stack never shares anything with the local stack', () => {
  const config = readFileSync(join(process.cwd(), 'supabase/config.toml'), 'utf8');
  const ports = Array.from({ length: 20 }, (_, i) => 61000 + i);
  const rewritten = rewriteStackConfig(config, { projectId: 'sfs-schema-abc123', ports });
  const active = (text: string) => text.split('\n').filter((line) => !line.trimStart().startsWith('#'));

  it('gives the stack its own project id, so containers and volumes do not collide', () => {
    expect(rewritten).toContain('project_id = "sfs-schema-abc123"');
    expect(rewritten).not.toContain('project_id = "sacred-fire-songs"');
  });

  it('moves every port to the ports it was given, each used once', () => {
    const used = active(rewritten)
      .map((line) => /^\s*(?:port|shadow_port|smtp_port|pop3_port|inspector_port)\s*=\s*(\d+)/.exec(line)?.[1])
      .filter((port): port is string => port !== undefined);
    expect(used.length).toBeGreaterThanOrEqual(6);
    expect(new Set(used).size).toBe(used.length);
    expect(used.every((port) => Number(port) >= 61000 && Number(port) < 61020)).toBe(true);
  });

  it('turns the seed files off and keeps every other setting', () => {
    expect(active(rewritten).join('\n')).toMatch(/\[db\.seed\]\s*enabled = false/);
    expect(rewritten).toContain('major_version = 17');
    expect(rewritten).toContain('site_url = "http://localhost:3000"');
  });

  it('refuses to run with too few ports', () => {
    expect(() => rewriteStackConfig(config, { projectId: 'x', ports: [61000] })).toThrow(/ports/);
  });
});

describe('schemaDiffMessage: what CI shows when the reference is stale', () => {
  const message = schemaDiffMessage('--- docs/design/db-schema.sql\n+++ generated\n@@ -1 +1 @@\n-old line\n+new line\n');

  it('shows the difference and names the command that fixes it', () => {
    expect(message).toContain('+new line');
    expect(message).toContain('docs/design/db-schema.sql is out of date');
    expect(message).toContain('npm run db:schema');
  });

  it('says that a hand edit is not the way to fix it', () => {
    expect(message).toMatch(/never edit it by hand/i);
  });
});

describe('compareSchemaText: the CI check', () => {
  const generated = formatSchema(dump);

  it('accepts the file the migrations build', () => {
    expect(compareSchemaText(generated, generated)).toEqual({ same: true, message: '' });
  });

  it('fails on a hand edit, shows it and names the command', () => {
    const edited = generated.replace('year integer,', 'year bigint,');
    const result = compareSchemaText(edited, generated);
    expect(result.same).toBe(false);
    expect(result.message).toContain('-    year bigint,');
    expect(result.message).toContain('+    year integer,');
    expect(result.message).toContain('npm run db:schema');
  });

  it('fails on a migration that changed the schema when the file was not regenerated', () => {
    const stale = generated.replace(/^CREATE INDEX idx_songbooks_title.*\n\n/m, '');
    const result = compareSchemaText(stale, generated);
    expect(result.same).toBe(false);
    expect(result.message).toContain('+CREATE INDEX idx_songbooks_title');
  });

  it('fails when the committed file is missing', () => {
    expect(compareSchemaText('', generated).same).toBe(false);
  });
});
