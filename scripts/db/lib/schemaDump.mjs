/**
 * Turns the output of `pg_dump --schema-only` into the readable schema reference docs/design/db-schema.sql (#821).
 *
 * Pure text in, text out: scripts/db/generate-schema.mjs builds a throwaway database from supabase/migrations/,
 * dumps it and hands the dump to formatSchema(). Tested by testing/contracts/vitest/db/schemaReference.test.ts.
 */

export const GENERATE_COMMAND = 'npm run db:schema';

const BLOCK_HEADER = /^--\n-- Name: (.*?); Type: (.*?); Schema: (.*?); Owner: .*\n--\n\n/gm;

/**
 * The session settings pg_dump writes once, in front of the first table: they end up below the block before it, which
 * they do not belong to, and move when a function that uses a table's row type puts that table earlier in the dump.
 */
const TRAILING_SESSION_SETTINGS = /(?:\n+SET default_(?:tablespace|table_access_method) = [^\n]*;)+\s*$/;

/**
 * Splits a plain-format pg_dump into one block per object: the "-- Name: ...; Type: ...; Schema: ..." header
 * comment pg_dump writes in front of every object, and the statements below it.
 * @returns {{ name: string, type: string, schema: string, body: string }[]}
 */
export function parseDump(text) {
  const headers = [...text.matchAll(BLOCK_HEADER)];
  return headers.map((m, i) => {
    const start = m.index + m[0].length;
    const end = i + 1 < headers.length ? headers[i + 1].index : text.length;
    const body = text
      .slice(start, end)
      .replace(/\n\\unrestrict .*\n[\s\S]*$/, '\n')
      .replace(TRAILING_SESSION_SETTINGS, '')
      .trim();
    return { name: m[1], type: m[2], schema: m[3], body };
  });
}

/** The PostgreSQL major version the dump was taken from ("17"), or '' when the dump does not say. */
export function dumpMajorVersion(text) {
  return /^-- Dumped from database version (\d+)/m.exec(text)?.[1] ?? '';
}

function header(major) {
  return [
    '-- =============================================================================',
    '-- Sacred Fire Songs: database schema (reference)',
    '--',
    '-- GENERATED FILE. DO NOT EDIT BY HAND.',
    '--',
    `-- Source:     supabase/migrations/ (the only way to install or upgrade a database)`,
    `-- Regenerate: ${GENERATE_COMMAND}`,
    '--             It builds a throwaway local Supabase stack from the migrations and writes this file.',
    '--             Run it whenever a migration changes the schema and commit the result.',
    '-- CI:         the db job generates the file again and fails on any difference.',
    '-- Conflicts:  when a merge conflicts in this file, take either side, merge the migrations,',
    `--             then run \`${GENERATE_COMMAND}\` again. Never resolve it by hand.`,
    '--',
    '-- Shows the final schema, each object once in its current form. It is a reference to read,',
    '-- not an install script: a database is built or upgraded only by running the migrations.',
    '--',
    '-- GRANTS: the default privileges of the platform are left out. Supabase gives new tables, functions and',
    '-- sequences to anon, authenticated and service_role by default, and that default differs between image',
    '-- versions, so it is cleared before the dump: this file shows only the grants and revokes that our',
    '-- migrations make. A real database can give a role more privileges than shown here (for example anon',
    '-- INSERT, UPDATE and DELETE on a table that has a SELECT grant below). Never read a missing',
    '-- GRANT as no access. Row-level security (the policies below) is what protects the rows, not the grants.',
    '-- It does not guard TRUNCATE, REFERENCES, TRIGGER and MAINTAIN: a migration revokes those from anon and',
    '-- authenticated, and supabase/tests/database/api_privileges.test.sql checks it on a real database.',
    '--',
    '-- SCOPE: the schema public, plus our policies and triggers on auth and storage, and the storage buckets and',
    '-- extensions that the migrations create. The other objects of the Supabase-managed schemas are the platform\'s',
    '-- and are not shown. The build fails when a migration changes anything else there, or adds a schema, a',
    '-- publication or a role.',
    '--',
    '-- NOT CHECKED: role memberships and role settings, revoked default privileges, a dropped schema, publication or',
    '-- role, and objects in other existing schemas (for example extensions). Review a migration that touches these',
    '-- by reading it: this file does not change.',
    major ? `-- Built with PostgreSQL ${major} on the local Supabase stack.` : null,
    '-- =============================================================================',
  ]
    .filter((line) => line !== null)
    .join('\n');
}

/**
 * In the schemas Supabase manages (auth, storage) only our own additions are part of the reference: every policy
 * (Supabase ships none on those tables) and every trigger that runs one of our functions in schema public.
 */
function isOurManagedObject(block) {
  if (block.type === 'POLICY') return true;
  return block.type === 'TRIGGER' && /\bEXECUTE (?:FUNCTION|PROCEDURE) public\./.test(block.body);
}

/** Blocks that describe the platform or this dump run, not our schema. */
export function isNoise(block) {
  if (block.type === 'SCHEMA' || block.type === 'DEFAULT ACL') return true;
  if (block.type === 'COMMENT' && /^SCHEMA /.test(block.name)) return true;
  if (block.type === 'ACL' && block.schema === '-') return block.name !== 'SCHEMA public';
  if (block.schema === 'public' || block.schema === '-') return false;
  return !isOurManagedObject(block);
}

/** Statement text of a block: trailing whitespace removed, blank lines collapsed. */
function clean(text) {
  return text
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const RULE = `-- ${'-'.repeat(77)}`;
const heading = (title) => `${RULE}\n-- ${title}\n${RULE}`;
/** Plain code-unit comparison: the same order on every machine and locale. */
const byText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** The order of the statements below a table or view. */
const SLOTS = ['definition', 'defaults', 'constraints', 'indexes', 'triggers', 'rls', 'policies', 'grants', 'comments'];

const functionBase = (signature) => signature.slice(0, signature.indexOf('('));
const firstWord = (name) => name.split(' ')[0];

/**
 * Where a block belongs: the object it describes ("table:songbooks", "function:fn_is_suspended") and the slot
 * below that object, or null for a statement without an owner we group by.
 */
function ownerOf(block) {
  const { name, type, body } = block;
  switch (type) {
    case 'TYPE':
    case 'DOMAIN':
      return { key: `type:${name}`, slot: 'definition' };
    case 'FUNCTION':
    case 'PROCEDURE':
      return { key: `function:${functionBase(name)}`, slot: 'definition' };
    case 'TABLE':
    case 'VIEW':
    case 'MATERIALIZED VIEW':
      return { key: `table:${name}`, slot: 'definition' };
    case 'DEFAULT':
      return { key: `table:${firstWord(name)}`, slot: 'defaults' };
    case 'CONSTRAINT':
      return { key: `table:${firstWord(name)}`, slot: 'constraints', rank: 0 };
    case 'FK CONSTRAINT':
      return { key: `table:${firstWord(name)}`, slot: 'constraints', rank: 1 };
    case 'INDEX': {
      const table = /\bON (?:ONLY )?[\w"]+\.("?[\w]+"?)/.exec(body)?.[1];
      return table ? { key: `table:${table}`, slot: 'indexes' } : null;
    }
    case 'TRIGGER':
      if (block.schema !== 'public') return { key: `managed:${block.schema}.${firstWord(name)}`, slot: 'triggers' };
      return { key: `table:${firstWord(name)}`, slot: 'triggers' };
    case 'ROW SECURITY':
      return { key: `table:${firstWord(name)}`, slot: 'rls' };
    case 'POLICY':
      if (block.schema !== 'public') return { key: `managed:${block.schema}.${firstWord(name)}`, slot: 'policies' };
      return { key: `table:${firstWord(name)}`, slot: 'policies' };
    case 'ACL':
    case 'COMMENT': {
      const slot = type === 'ACL' ? 'grants' : 'comments';
      let m;
      if ((m = /^(?:TABLE|VIEW|MATERIALIZED VIEW) (\S+)$/.exec(name))) return { key: `table:${m[1]}`, slot, rank: 0 };
      if ((m = /^COLUMN ([^.\s]+)\./.exec(name))) return { key: `table:${m[1]}`, slot, rank: 1 };
      if ((m = /^(?:CONSTRAINT|TRIGGER|POLICY) .* ON (\S+)$/.exec(name))) return { key: `table:${m[1]}`, slot, rank: 2 };
      if ((m = /^(?:FUNCTION|PROCEDURE) (.+)$/.exec(name))) return { key: `function:${functionBase(m[1])}`, slot };
      if ((m = /^(?:TYPE|DOMAIN) (\S+)$/.exec(name))) return { key: `type:${m[1]}`, slot };
      if (name === 'SCHEMA public') return { key: 'schema:public', slot };
      return null;
    }
    default:
      return null;
  }
}

const TITLE = { table: 'Table', view: 'View', type: 'Type', function: 'Function', schema: 'Schema', managed: 'Managed table' };

const sqlValue = (value) => {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  const text = Array.isArray(value) ? `{${value.join(',')}}` : String(value);
  return `'${text.replace(/'/g, "''")}'`;
};

/** The sections for what the migrations create outside of pg_dump's reach: extensions and storage buckets. */
function extrasSections({ extensions = [], buckets = [] }) {
  const sections = [];
  if (extensions.length > 0) {
    const lines = [...extensions]
      .sort((a, b) => byText(a.name, b.name))
      .map((e) => `CREATE EXTENSION IF NOT EXISTS ${/^[a-z_][a-z0-9_]*$/.test(e.name) ? e.name : `"${e.name}"`} WITH SCHEMA ${e.schema};`);
    sections.push(`${heading('Extensions created by the migrations')}\n\n${lines.join('\n')}`);
  }
  if (buckets.length > 0) {
    const lines = [...buckets]
      .sort((a, b) => byText(a.id, b.id))
      .map((b) => {
        const values = [b.id, b.name, b.public, b.file_size_limit, b.allowed_mime_types].map(sqlValue).join(', ');
        return `INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES (${values});`;
      });
    sections.push(`${heading('Storage buckets created by the migrations (rows of storage.buckets)')}\n\n${lines.join('\n')}`);
  }
  return sections;
}

/**
 * @param {string} dumpText `pg_dump --schema-only --no-owner` output
 * @param {{ extensions?: { name: string, schema: string }[], buckets?: object[] }} [extras] what the migrations create
 *   that a schema dump does not contain (see schemaCoverage.mjs)
 * @returns {string} the contents of docs/design/db-schema.sql
 */
export function formatSchema(dumpText, extras = {}) {
  const blocks = parseDump(dumpText).filter((block) => !isNoise(block));

  /** @type {Map<string, { kind: string, title: string, slots: Map<string, { name: string, rank: number, text: string }[]> }>} */
  const objects = new Map();
  const other = [];
  const entry = (key, kind, title) => {
    if (!objects.has(key)) objects.set(key, { kind, title, slots: new Map() });
    return objects.get(key);
  };

  // The defining statements first, so that every later block finds its object.
  for (const block of blocks) {
    const owner = ownerOf(block);
    if (!owner || owner.slot !== 'definition') continue;
    const kind = block.type === 'TABLE' ? 'table' : /VIEW$/.test(block.type) ? 'view' : /^(TYPE|DOMAIN)$/.test(block.type) ? 'type' : 'function';
    entry(owner.key, kind, `${TITLE[kind]} public.${block.name}`);
  }
  entry('schema:public', 'schema', 'Schema public');
  for (const block of blocks) {
    const owner = block.schema !== 'public' && block.schema !== '-' ? ownerOf(block) : null;
    if (owner) entry(owner.key, 'managed', `${TITLE.managed} ${owner.key.slice('managed:'.length)}`);
  }

  for (const block of blocks) {
    const owner = ownerOf(block);
    const target = owner && objects.get(owner.key);
    if (!target) {
      other.push({ name: block.name, text: clean(block.body) });
      continue;
    }
    if (!target.slots.has(owner.slot)) target.slots.set(owner.slot, []);
    target.slots.get(owner.slot).push({ name: block.name, rank: owner.rank ?? 0, text: clean(block.body) });
  }

  const render = ({ title, slots }) => {
    const statements = SLOTS.flatMap((slot) =>
      (slots.get(slot) ?? []).sort((a, b) => a.rank - b.rank || byText(a.name, b.name)).map((item) => item.text),
    );
    return statements.length === 0 ? null : `${heading(title)}\n\n${statements.join('\n\n')}`;
  };

  const ofKind = (kind) =>
    [...objects.values()]
      .filter((object) => object.kind === kind)
      .sort((a, b) => byText(a.title, b.title))
      .map(render)
      .filter((text) => text !== null);

  const sections = [
    ...ofKind('schema'),
    ...ofKind('type'),
    ...ofKind('function'),
    ...ofKind('table'),
    ...ofKind('view'),
    ...ofKind('managed'),
    ...(other.length > 0
      ? [`${heading('Other objects')}\n\n${other.sort((a, b) => byText(a.name, b.name)).map((item) => item.text).join('\n\n')}`]
      : []),
    ...extrasSections(extras),
  ];
  return `${header(dumpMajorVersion(dumpText))}\n\n${sections.join('\n\n')}\n`;
}
