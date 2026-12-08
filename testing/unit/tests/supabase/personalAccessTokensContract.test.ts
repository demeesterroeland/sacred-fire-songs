import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('personal access token database contract', () => {
  it('has a migration and pgTAP contract for the PAT database surface', () => {
    const migrations = fs.readdirSync(path.resolve(process.cwd(), 'supabase/migrations'))
      .filter((file) => file.endsWith('.sql'))
      .sort();
    const migration = migrations
      .map((file) => fs.readFileSync(path.resolve(process.cwd(), 'supabase/migrations', file), 'utf8'))
      .find((sql) => sql.includes('personal_access_tokens'));

    expect(migration).toMatch(/create table[^;(]*personal_access_tokens/i);
    expect(fs.existsSync(path.resolve(process.cwd(), 'supabase/tests/database/tokens.test.sql'))).toBe(true);
  });
});
