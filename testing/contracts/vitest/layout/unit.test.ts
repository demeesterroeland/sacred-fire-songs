import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = path.resolve(__dirname, '../../../..');
const UNIT_DIR = path.join(REPO_ROOT, 'testing/unit/tests');
const FIXTURES_DIR = path.join(REPO_ROOT, 'testing/fixtures');

const TEST_FILE_RE = /\.test\.(ts|tsx|mjs)$/;

function walkFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const entries = readdirSync(dir).sort();
  const files: string[] = [];
  for (const name of entries) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      files.push(...walkFiles(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

function relFrom(base: string, full: string): string {
  return path.relative(base, full).split(path.sep).join('/');
}

describe('unit test layout', () => {
  it('keeps test files out of the unit test root', () => {
    const rootFiles = readdirSync(UNIT_DIR)
      .filter((name) => statSync(path.join(UNIT_DIR, name)).isFile())
      .sort();
    expect(rootFiles.filter((name) => TEST_FILE_RE.test(name))).toEqual([]);
  });

  it('does not use both singular and plural folder names', () => {
    const folders = new Set<string>();
    const duplicates: string[] = [];

    function collect(dir: string): void {
      for (const name of readdirSync(dir)) {
        const full = path.join(dir, name);
        if (!statSync(full).isDirectory()) continue;
        const key = name.endsWith('s') ? name.slice(0, -1) : `${name}s`;
        if (folders.has(key) && !folders.has(name)) duplicates.push(name);
        folders.add(name);
        collect(full);
      }
    }

    collect(UNIT_DIR);
    expect(duplicates).toEqual([]);
  });

  it('keeps non-test fixtures only in the shared fixture tree', () => {
    const fixtureFiles = walkFiles(UNIT_DIR).filter((file) => !TEST_FILE_RE.test(file));
    expect(fixtureFiles.map((file) => relFrom(REPO_ROOT, file))).toEqual([]);

    expect(existsSync(path.join(FIXTURES_DIR, 'chordpro'))).toBe(true);
    expect(existsSync(path.join(FIXTURES_DIR, 'text'))).toBe(true);
    expect(existsSync(path.join(FIXTURES_DIR, 'sql'))).toBe(true);
  });
});
