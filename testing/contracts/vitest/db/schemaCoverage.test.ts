import { describe, expect, it } from 'vitest';
import { findUnreportedChanges, reportedExtras } from '../../../../scripts/db/lib/schemaCoverage.mjs';
import { formatSchema } from '../../../../scripts/db/lib/schemaDump.mjs';

// Issue #821, review of PR #839 (point 5): the generated file shows `public` plus our policies and triggers on auth and
// storage, our storage buckets and our extensions. When a migration changes anything else the file leaves out
// (a schema of its own, a column on auth.users, an index on storage.objects, a publication, a role, ...), the build must
// fail with a message instead of staying green. These tests cover the comparison; scripts/db/lib/generateSchema.mjs
// runs it on the stack before and after the migrations.

const block = (name: string, type: string, schema: string, body: string) =>
  `--\n-- Name: ${name}; Type: ${type}; Schema: ${schema}; Owner: -\n--\n\n${body}\n\n\n`;
const dumpOf = (...blocks: string[]) => `-- Dumped from database version 17.6\n\n${blocks.join('')}`;

const usersTable = (extra = '') =>
  block('users', 'TABLE', 'auth', `CREATE TABLE auth.users (\n    id uuid NOT NULL,\n    email text${extra}\n);`);
const objectsTable = block('objects', 'TABLE', 'storage', 'CREATE TABLE storage.objects (\n    id uuid NOT NULL\n);');
const ourPolicy = block('objects Allow avatars', 'POLICY', 'storage', 'CREATE POLICY "Allow avatars" ON storage.objects USING (true);');
const ourTrigger = block('users on_auth_user_created', 'TRIGGER', 'auth', 'CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();');
const platformTrigger = block('objects update_objects_updated_at', 'TRIGGER', 'storage', 'CREATE TRIGGER update_objects_updated_at BEFORE UPDATE ON storage.objects FOR EACH ROW EXECUTE FUNCTION storage.update_updated_at_column();');
const publicTable = block('songs', 'TABLE', 'public', 'CREATE TABLE public.songs (\n    id uuid NOT NULL\n);');

const baseline = dumpOf(usersTable(), objectsTable, platformTrigger);
const base = { baselineDump: baseline, before: { schemas: ['auth', 'public', 'storage'], extensions: [], publications: [], roles: [], buckets: [] } };

describe('findUnreportedChanges: the dump (auth, storage and public)', () => {
  it('finds nothing when the migrations only add what the file shows: tables in public, our policies and triggers', () => {
    const after = dumpOf(usersTable(), objectsTable, platformTrigger, ourPolicy, ourTrigger, publicTable);
    expect(findUnreportedChanges({ ...base, finalDump: after, after: base.before })).toEqual([]);
  });

  it('finds nothing when the session SET lines of pg_dump move: it writes them once, before the first table', () => {
    // A public function that returns the rows of a table puts that table, and the SET lines, earlier in the dump.
    const session = "SET default_tablespace = '';\n\nSET default_table_access_method = heap;\n\n";
    const fn = (name: string) => block(`${name}()`, 'FUNCTION', 'storage', `CREATE FUNCTION storage.${name}() RETURNS integer LANGUAGE sql AS $$ select 1 $$;`);
    const before = dumpOf(fn('first'), fn('second'), session, usersTable());
    const after = dumpOf(fn('first'), session, publicTable, fn('second'), usersTable());
    expect(findUnreportedChanges({ ...base, baselineDump: before, finalDump: after, after: base.before })).toEqual([]);
  });

  it('names a column that a migration adds to a table of the platform', () => {
    const after = dumpOf(usersTable(',\n    nickname text'), objectsTable, platformTrigger);
    const found = findUnreportedChanges({ ...base, finalDump: after, after: base.before });
    expect(found).toHaveLength(1);
    expect(found[0]).toMatch(/changed TABLE auth\.users/);
  });

  it('names an index, a function and a trigger of the platform that a migration adds or drops', () => {
    const index = block('idx_objects_name', 'INDEX', 'storage', 'CREATE INDEX idx_objects_name ON storage.objects USING btree (name);');
    const fn = block('helper()', 'FUNCTION', 'storage', 'CREATE FUNCTION storage.helper() RETURNS integer LANGUAGE sql AS $$ select 1 $$;');
    const added = findUnreportedChanges({ ...base, finalDump: dumpOf(usersTable(), objectsTable, platformTrigger, index, fn), after: base.before });
    expect(added.join('\n')).toMatch(/added INDEX storage\.idx_objects_name/);
    expect(added.join('\n')).toMatch(/added FUNCTION storage\.helper\(\)/);
    const dropped = findUnreportedChanges({ ...base, finalDump: dumpOf(usersTable(), objectsTable), after: base.before });
    expect(dropped.join('\n')).toMatch(/removed TRIGGER storage\.objects update_objects_updated_at/);
  });

  it('names a default privilege that a migration sets in public, which the file cannot show', () => {
    const acl = block('DEFAULT PRIVILEGES FOR TABLES', 'DEFAULT ACL', 'public', 'ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT SELECT ON TABLES TO anon;');
    const found = findUnreportedChanges({ ...base, finalDump: dumpOf(usersTable(), objectsTable, platformTrigger, acl), after: base.before });
    expect(found.join('\n')).toMatch(/added DEFAULT ACL .*DEFAULT PRIVILEGES FOR TABLES/);
  });
});

describe('findUnreportedChanges: the catalog (schemas, extensions, publications, roles)', () => {
  const same = { baselineDump: baseline, finalDump: baseline };

  it('names a schema of its own', () => {
    const after = { ...base.before, schemas: ['auth', 'extras', 'public', 'storage'] };
    expect(findUnreportedChanges({ ...same, before: base.before, after }).join('\n')).toMatch(/new schema extras/);
  });

  it('does not count the bookkeeping schema of the CLI', () => {
    const after = { ...base.before, schemas: ['auth', 'public', 'storage', 'supabase_migrations'] };
    expect(findUnreportedChanges({ ...same, before: base.before, after })).toEqual([]);
  });

  it('names a new publication, a table added to one and a new role', () => {
    const before = { ...base.before, publications: ['supabase_realtime'] };
    const after = { ...before, publications: ['supabase_realtime', 'supabase_realtime public.songs', 'extra_pub'], roles: ['app_reader'] };
    const found = findUnreportedChanges({ ...same, before, after }).join('\n');
    expect(found).toMatch(/new publication extra_pub/);
    expect(found).toMatch(/publication supabase_realtime now includes public\.songs/);
    expect(found).toMatch(/new role app_reader/);
  });
});

describe('reportedExtras: what the file shows besides the dump', () => {
  it('returns the extensions and the storage buckets that the migrations added, and nothing the platform had', () => {
    const before = { ...base.before, extensions: [{ name: 'pgcrypto', schema: 'extensions' }], buckets: [{ id: 'platform', name: 'platform', public: false, file_size_limit: null, allowed_mime_types: null }] };
    const after = {
      ...before,
      extensions: [{ name: 'pg_trgm', schema: 'extensions' }, { name: 'pgcrypto', schema: 'extensions' }],
      buckets: [{ id: 'avatars', name: 'avatars', public: true, file_size_limit: null, allowed_mime_types: null }, ...before.buckets],
    };
    expect(reportedExtras(before, after)).toEqual({
      extensions: [{ name: 'pg_trgm', schema: 'extensions' }],
      buckets: [{ id: 'avatars', name: 'avatars', public: true, file_size_limit: null, allowed_mime_types: null }],
    });
  });
});

describe('formatSchema: extensions and storage buckets', () => {
  const dump = dumpOf(publicTable);
  const extras = {
    extensions: [{ name: 'pg_trgm', schema: 'extensions' }],
    buckets: [
      { id: 'rehearsals', name: 'rehearsals', public: false, file_size_limit: 26214400, allowed_mime_types: ['audio/webm', 'audio/mp4'] },
      { id: 'avatars', name: 'avatars', public: true, file_size_limit: null, allowed_mime_types: null },
    ],
  };

  it('writes one section for the extensions and one for the buckets, buckets by id', () => {
    const out = formatSchema(dump, extras);
    expect(out).toContain('CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;');
    expect(out).toContain("INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES ('avatars', 'avatars', true, NULL, NULL);");
    expect(out).toContain("VALUES ('rehearsals', 'rehearsals', false, 26214400, '{audio/webm,audio/mp4}');");
    expect(out.indexOf("('avatars'")).toBeLessThan(out.indexOf("('rehearsals'"));
  });

  it('writes no section when there is nothing to show', () => {
    const out = formatSchema(dump, { extensions: [], buckets: [] });
    expect(out).not.toMatch(/EXTENSION|storage\.buckets/);
    expect(formatSchema(dump)).toBe(out);
  });
});
