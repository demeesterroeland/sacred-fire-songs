/**
 * Finds what a migration changes that docs/design/db-schema.sql cannot show (#821).
 *
 * The file shows the schema `public`, our policies and triggers on the Supabase-managed schemas `auth` and `storage`,
 * the extensions and the storage buckets the migrations create. The generator takes a snapshot of the throwaway stack
 * before and after the migrations; this compares the two, and the build fails on what it finds: otherwise the file would
 * not change and the check "the file matches the migrations" would stay green. Not compared, and named in the header of
 * the file: role memberships and settings, revoked default privileges, dropped schemas, publications and roles, and
 * objects in other existing schemas.
 * Pure functions: tested by testing/contracts/vitest/db/schemaCoverage.test.ts.
 */
import { isNoise, parseDump } from './schemaDump.mjs';

/** Schemas the CLI itself creates while it applies the migrations (the list of applied migrations). */
const TOOL_SCHEMAS = new Set(['supabase_migrations']);

/** One JSON document with the catalog facts that are not part of a schema dump. Run with psql -At. */
export const CATALOG_QUERY = `
SELECT json_build_object(
  'schemas', (SELECT coalesce(json_agg(nspname ORDER BY nspname), '[]'::json) FROM pg_namespace
               WHERE nspname !~ '^pg_' AND nspname <> 'information_schema'),
  'extensions', (SELECT coalesce(json_agg(json_build_object('name', e.extname, 'schema', n.nspname) ORDER BY e.extname), '[]'::json)
                   FROM pg_extension e JOIN pg_namespace n ON n.oid = e.extnamespace),
  'publications', (SELECT coalesce(json_agg(x.item ORDER BY x.item), '[]'::json) FROM (
                     SELECT pubname::text AS item FROM pg_publication
                     UNION ALL
                     SELECT pubname || ' ' || schemaname || '.' || tablename FROM pg_publication_tables) x),
  'roles', (SELECT coalesce(json_agg(rolname ORDER BY rolname), '[]'::json) FROM pg_roles WHERE rolname !~ '^pg_'),
  'buckets', (SELECT coalesce(json_agg(json_build_object('id', id, 'name', name, 'public', public,
                     'file_size_limit', file_size_limit, 'allowed_mime_types', allowed_mime_types) ORDER BY id), '[]'::json)
                FROM storage.buckets)
);`;

const label = (block) => `${block.type} ${block.schema}.${block.name}`;

/** Blocks of a dump that the file leaves out (platform objects, the schema itself, default privileges), by label. */
function leftOut(dump) {
  return new Map(parseDump(dump).filter(isNoise).map((block) => [label(block), block.body]));
}

/**
 * @param {{ baselineDump: string, finalDump: string, before: object, after: object }} snapshots the `pg_dump` text and
 *   the parsed CATALOG_QUERY result of the stack before and after the migrations
 * @returns {string[]} one line per change the file cannot show; empty when the file shows everything
 */
export function findUnreportedChanges({ baselineDump, finalDump, before, after }) {
  const found = [];

  const was = leftOut(baselineDump);
  const now = leftOut(finalDump);
  for (const [name, body] of now) {
    if (!was.has(name)) found.push(`added ${name}`);
    else if (was.get(name) !== body) found.push(`changed ${name}`);
  }
  for (const name of was.keys()) if (!now.has(name)) found.push(`removed ${name}`);

  const added = (key, list = (snapshot) => snapshot[key] ?? []) => list(after).filter((item) => !list(before).includes(item));
  for (const schema of added('schemas')) if (!TOOL_SCHEMAS.has(schema)) found.push(`new schema ${schema}`);
  for (const item of added('publications')) {
    const [publication, table] = item.split(' ');
    found.push(table ? `publication ${publication} now includes ${table}` : `new publication ${publication}`);
  }
  for (const role of added('roles')) found.push(`new role ${role}`);
  return found;
}

/** The extensions and storage buckets that the migrations created: the file lists them. */
export function reportedExtras(before, after) {
  const has = (list, key, value) => (list ?? []).some((item) => item[key] === value);
  return {
    extensions: (after.extensions ?? []).filter((e) => !has(before.extensions, 'name', e.name)),
    buckets: (after.buckets ?? []).filter((b) => !has(before.buckets, 'id', b.id)),
  };
}
