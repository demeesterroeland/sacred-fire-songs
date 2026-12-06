// Two parallel PRs can each add a migration with the same timestamp. Supabase records the version
// prefix in schema_migrations, so a duplicate breaks `supabase start` / `db push` (#782).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const DIR = path.resolve(process.cwd(), 'supabase/migrations');

describe('supabase migrations', () => {
  it('every migration file has a unique version prefix', () => {
    const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.sql'));
    const byVersion = new Map<string, string[]>();
    for (const f of files) {
      const version = f.split('_')[0];
      byVersion.set(version, [...(byVersion.get(version) ?? []), f]);
    }
    const duplicates = [...byVersion.entries()].filter(([, fs2]) => fs2.length > 1);
    expect(duplicates).toEqual([]);
  });
});
