// Review of #816 (#751): scripts/db/run-migrations.sh runs a file with a plpgsql BEGIN in autocommit mode, so
// a migration that merges rows must open its own transaction or a failure leaves it half-applied.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

it('the artist merge migration is one transaction, also under the migration runner', () => {
  const sql = readFileSync(join(process.cwd(), 'supabase/migrations/20261206190000_artist_name_nfc.sql'), 'utf8');
  const statements = sql
    .split('\n')
    .map((line) => line.replace(/--.*$/, '').trim())
    .filter((line) => line !== '');

  expect(statements[0]).toBe('BEGIN;');
  expect(statements.at(-1)).toBe('COMMIT;');
  expect(statements.filter((line) => /^(BEGIN|COMMIT|ROLLBACK);$/.test(line))).toEqual(['BEGIN;', 'COMMIT;']);
});
