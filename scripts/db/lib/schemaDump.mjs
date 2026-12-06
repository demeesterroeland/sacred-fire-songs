/**
 * Turns the output of `pg_dump --schema-only` into the readable schema reference docs/design/db-schema.sql (#821).
 *
 * Pure text in, text out: scripts/db/generate-schema.mjs builds a throwaway database from supabase/migrations/,
 * dumps it and hands the dump to formatSchema(). Tested by testing/contracts/vitest/db/schemaReference.test.ts.
 */

export const GENERATE_COMMAND = 'npm run db:schema';

const BLOCK_HEADER = /^--\n-- Name: (.*?); Type: (.*?); Schema: (.*?); Owner: .*\n--\n\n/gm;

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
    major ? `-- Built with PostgreSQL ${major} on the local Supabase stack.` : null,
    '-- =============================================================================',
  ]
    .filter((line) => line !== null)
    .join('\n');
}

/** Blocks that describe the platform or this dump run, not our schema. */
function isNoise(block) {
  if (block.type === 'SCHEMA' || block.type === 'DEFAULT ACL') return true;
  return block.schema !== 'public' && block.schema !== '-';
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

/**
 * @param {string} dumpText `pg_dump --schema-only --no-owner` output
 * @returns {string} the contents of docs/design/db-schema.sql
 */
export function formatSchema(dumpText) {
  const blocks = parseDump(dumpText).filter((block) => !isNoise(block));
  const body = blocks.map((block) => clean(block.body)).join('\n\n');
  return `${header(dumpMajorVersion(dumpText))}\n\n${body}\n`;
}
