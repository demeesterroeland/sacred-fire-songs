import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * #822: a personal access token session cannot curate the catalog. Behaviour is tested in pgTAP
 * (pat_catalog_writes.test.sql) against the migrations; this keeps the fresh-install schema equal.
 */
const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8');

/** `table command` of every restrictive policy whose name starts with "Token sessions". */
function tokenWriteGuards(sql: string): string[] {
  const code = sql.replace(/--.*$/gm, '').replace(/\s+/g, ' ');
  const policy = /create policy "Token sessions [^"]*" on (?:public\.)?(\w+) as restrictive for (\w+) to authenticated/gi;
  return [...code.matchAll(policy)].map(([, table, command]) => `${table} ${command.toUpperCase()}`).sort();
}

const schema = tokenWriteGuards(read('docs/design/db-schema.sql'));

describe('db-schema.sql: token sessions and catalog writes (#822)', () => {
  it.each([
    'song_translations',
    'songbooks',
    'song_version_sources',
    'compositions',
    'song_versions',
    'categories',
  ])('%s guards every write of a token session', (table) => {
    expect(schema.filter((guard) => guard.startsWith(`${table} `))).toEqual([
      `${table} DELETE`,
      `${table} INSERT`,
      `${table} UPDATE`,
    ]);
  });

  it('song_category_map guards adding and removing (it has no update policy)', () => {
    expect(schema.filter((guard) => guard.startsWith('song_category_map '))).toEqual([
      'song_category_map DELETE',
      'song_category_map INSERT',
    ]);
  });
});
