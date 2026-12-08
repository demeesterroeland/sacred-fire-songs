import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = path.resolve(__dirname, '../../../..');
const UNIT_DIR = path.join(REPO_ROOT, 'testing/unit/tests');
const CONTRACTS_DIR = path.join(REPO_ROOT, 'testing/contracts');
const CONTRACTS_VITEST_DIR = path.join(CONTRACTS_DIR, 'vitest');
const CONTRACTS_SCRIPTS_DIR = path.join(CONTRACTS_DIR, 'scripts');
const LEGACY_SCRIPTS_DIR = path.join(REPO_ROOT, 'testing/scripts');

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

/**
 * Legacy exceptions outside Chore 10.1.2's ownership:
 * - legal/legalPages.test.tsx: 1-line check ensuring package.json has no speed-insights dependency
 * - songs/translationLanguageSql.test.ts: imports pure SQL helpers from @/scripts/db/generate-translation-language-names
 * Do not add new exceptions; new repo/pipeline contract tests belong in testing/contracts/vitest/.
 */
function findRepoPlumbingViolations(rel: string, content: string): string[] {
  const hits: string[] = [];
  if (/\.github\//.test(content)) {
    hits.push('.github/');
  }

  const sanitizedScripts =
    rel === 'lib/songs/translationLanguageSql.test.ts'
      ? content.replaceAll('scripts/db/generate-translation-language-names', '<allowed-sql-helper>')
      : content;
  if (/scripts\//.test(sanitizedScripts)) {
    hits.push('scripts/');
  }

  const sanitizedPackageJson =
    rel === 'components/legal/legalPages.test.tsx'
      ? content.replace("expect(readFileSync('package.json', 'utf8')).not.toContain('speed-insights');", '')
      : content;
  if (/['"`]package\.json['"`]/.test(sanitizedPackageJson)) {
    hits.push('package.json');
  }

  return hits;
}

describe('testing/unit/tests repo-plumbing boundary', () => {
  it('does not retain moved contract subdirectories under testing/unit/tests/', () => {
    const forbiddenDirs = ['ci', 'e2e', 'scripts', 'docs'].filter((dir) => existsSync(path.join(UNIT_DIR, dir)));
    expect(forbiddenDirs).toEqual([]);
  });

  it('has no test files under testing/unit/tests/ reading .github/, scripts/, or package.json', () => {
    const testFiles = walkFiles(UNIT_DIR).filter((f) => TEST_FILE_RE.test(f));
    expect(testFiles.length).toBeGreaterThan(0);

    const violations: string[] = [];
    for (const file of testFiles) {
      const rel = relFrom(UNIT_DIR, file);
      const hits = findRepoPlumbingViolations(rel, readFileSync(file, 'utf8'));
      if (hits.length > 0) {
        violations.push(`${rel}: ${hits.join(', ')}`);
      }
    }
    expect(violations).toEqual([]);
  });
});

describe('testing/contracts/ layout', () => {
  it('keeps only vitest/ and scripts/ directly inside testing/contracts/', () => {
    expect(existsSync(CONTRACTS_DIR)).toBe(true);
    const entries = readdirSync(CONTRACTS_DIR).sort();
    expect(entries).toEqual(['scripts', 'vitest']);
  });

  it('has moved all *.bats suites from testing/scripts/ into testing/contracts/scripts/', () => {
    expect(existsSync(LEGACY_SCRIPTS_DIR)).toBe(false);
    const files = walkFiles(CONTRACTS_SCRIPTS_DIR).map((f) => relFrom(CONTRACTS_SCRIPTS_DIR, f));
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((f) => !f.endsWith('.bats'))).toEqual([]);
  });

  it('contains only Vitest test files inside testing/contracts/vitest/', () => {
    const files = walkFiles(CONTRACTS_VITEST_DIR).map((f) => relFrom(CONTRACTS_VITEST_DIR, f));
    expect(files.length).toBeGreaterThan(0);
    expect(files).toContain('layout/contracts.test.ts');
    expect(files.filter((f) => !TEST_FILE_RE.test(f))).toEqual([]);
  });

  it('configures Vitest projects for both unit and contracts in vitest.config.ts', () => {
    const config = readFileSync(path.join(REPO_ROOT, 'vitest.config.ts'), 'utf8');
    expect(config).toContain('projects');
    expect(config).toContain('testing/unit/tests/**');
    expect(config).toContain('testing/contracts/vitest/**');
  });

  it('wires npm test, test:scripts, and CI shellcheck to the split layout', () => {
    const pkg = JSON.parse(readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8')) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts.test).toBe('vitest run');
    expect(pkg.scripts['test:scripts']).toBe('bats testing/contracts/scripts');

    const ci = readFileSync(path.join(REPO_ROOT, '.github/workflows/ci.yml'), 'utf8');
    expect(ci).toContain('testing/contracts/scripts/*.bats');
    expect(ci).not.toContain('testing/scripts/*.bats');
  });
});
