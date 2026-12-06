import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { formatSchema } from '../../../../scripts/db/lib/schemaDump.mjs';

// Issue #821: docs/design/db-schema.sql is generated from the migrations (npm run db:schema).
// These tests cover the pure formatting step on a pg_dump excerpt; the real generation and the CI comparison are
// covered by testing/bdd/features/cicd/schema-reference.feature.

const dump = readFileSync(join(process.cwd(), 'testing/fixtures/db/pg-dump-excerpt.sql'), 'utf8');
const out = formatSchema(dump);

describe('formatSchema: header and run-specific lines', () => {
  it('opens with a "generated, do not edit" header that names the command and the migrations', () => {
    const head = out.split('\n').slice(0, 20).join('\n');
    expect(head).toContain('GENERATED FILE. DO NOT EDIT BY HAND.');
    expect(head).toContain('npm run db:schema');
    expect(head).toContain('supabase/migrations/');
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
