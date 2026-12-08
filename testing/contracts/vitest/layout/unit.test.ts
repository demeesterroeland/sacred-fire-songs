import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { namesARound } from '../../../support/roundNames';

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

  it('names every unit test file and folder after behaviour, not after a release or review round', () => {
    const offending = walkFiles(UNIT_DIR)
      .map((file) => relFrom(UNIT_DIR, file))
      .filter((rel) => rel.split('/').some(namesARound));
    expect(offending).toEqual([]);
  });

  it('does not use both singular and plural folder names', () => {
    const duplicates: string[] = [];
    const rootFolders = readdirSync(UNIT_DIR)
      .filter((name) => statSync(path.join(UNIT_DIR, name)).isDirectory())
      .sort();
    const rootSet = new Set(rootFolders);
    for (const name of rootFolders) {
      const singular = name.endsWith('s') ? name.slice(0, -1) : `${name}s`;
      if (rootSet.has(singular) && name !== singular) duplicates.push(name);
    }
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
