import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(__dirname, '../../../..');
const UNIT_DIR = path.join(ROOT, 'testing/unit/tests');
const DB_CONTRACT_DIR = path.join(ROOT, 'testing/contracts/vitest/db');
const PG_TAP_DIR = path.join(ROOT, 'supabase/tests/database');
const DATABASE_CONTRACTS = [
  'recordingColumnGrant.test.ts',
  'schemaAdminSetUserRole.test.ts',
  'schemaCatalogEdits.test.ts',
  'schemaSearchFilterCounts.test.ts',
  'schemaSongLink.test.ts',
  'schemaSongLinkSuggestions.test.ts',
  'schemaSongPolicies.test.ts',
  'schemaSongbookTables.test.ts',
];
const PG_TAP_SUITES = [
  'artists.test.sql',
  'link_suggestions.test.sql',
  'pat_session_guards.test.sql',
  'pat_sessions.test.sql',
  'playlists.test.sql',
  'profiles.test.sql',
  'recordings.test.sql',
  'songbooks.test.sql',
  'songs.test.sql',
  'tokens.test.sql',
];

describe('database test layout', () => {
  it('keeps fresh-install schema contracts out of the application unit-test tree', () => {
    const unitSchemaTests = readdirSync(UNIT_DIR).filter(
      (file) => file !== 'schemas.test.ts' && /^schema.*\.test\.ts$/.test(file)
    );
    const contractFiles = existsSync(DB_CONTRACT_DIR) ? readdirSync(DB_CONTRACT_DIR).sort() : [];

    expect(unitSchemaTests).toEqual([]);
    expect(contractFiles).toEqual(DATABASE_CONTRACTS);
  });

  it('keeps pgTAP suites in Supabase database tests and wires the database command', () => {
    const packageJson = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as {
      scripts: Record<string, string>;
    };
    const pgTapFiles = readdirSync(PG_TAP_DIR)
      .filter((file) => file.endsWith('.test.sql'))
      .sort();

    expect(pgTapFiles).toEqual(PG_TAP_SUITES);
    expect(packageJson.scripts['test:db']).toBe('supabase test db');
  });
});

describe('Supabase migration versions', () => {
  it('gives every migration a unique version prefix', () => {
    const versions = readdirSync(path.join(ROOT, 'supabase/migrations'))
      .filter((file) => file.endsWith('.sql'))
      .map((file) => file.split('_')[0]);
    const duplicates = versions.filter((version, i) => versions.indexOf(version) !== i);
    expect(duplicates, 'duplicate migration versions break supabase db reset').toEqual([]);
  });
});
