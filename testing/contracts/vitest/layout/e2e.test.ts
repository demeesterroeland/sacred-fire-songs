import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Layout contract tests for Epic 10.1, Chore 10.1.8 (#728):
// - Every Playwright spec lives inside a product-domain subfolder `testing/e2e/tests/<domain>/`
// - No spec filename refers to a release (`ux-v\d`), review round (`validation-\d`, `review-\d`), or `repro`

const REPO_ROOT = path.resolve(__dirname, '../../../..');
const E2E_TESTS_DIR = path.join(REPO_ROOT, 'testing/e2e/tests');
const FORBIDDEN_NAME_RE = /ux-v\d|validation-\d|review-\d|repro/i;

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

function relPosix(base: string, full: string): string {
  return path.relative(base, full).split(path.sep).join('/');
}

describe('Chore 10.1.8 (#728): E2E domain layout & behaviour naming', () => {
  const specPaths = walkFiles(E2E_TESTS_DIR)
    .filter((file) => file.endsWith('.spec.ts'))
    .map((file) => relPosix(E2E_TESTS_DIR, file));

  it('has Playwright specs under testing/e2e/tests/', () => {
    expect(specPaths.length).toBeGreaterThan(0);
  });

  it('keeps zero .spec.ts files directly in testing/e2e/tests/ (every spec lives in testing/e2e/tests/<domain>/)', () => {
    const topLevelSpecs = specPaths.filter((rel) => !rel.includes('/'));
    expect(topLevelSpecs).toEqual([]);
  });

  it('names every spec after behaviour, without ux-vN, validation-N, review-N, or repro', () => {
    const offending = specPaths.filter((rel) => FORBIDDEN_NAME_RE.test(path.posix.basename(rel)));
    expect(offending).toEqual([]);
  });
});

describe('Chore 10.1.18 (#896): the browser tests live under testing/e2e/', () => {
  const tracked = (dir: string) =>
    execFileSync('git', ['ls-files', '--', dir], { cwd: REPO_ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);

  it('keeps the specs in testing/e2e/ and nothing tracked in a root e2e/ folder', () => {
    expect(tracked('e2e')).toEqual([]);
    expect(tracked('testing/e2e/tests').filter((file) => file.endsWith('.spec.ts'))).not.toEqual([]);
  });

  it('ignores the saved sign-in state, so a session cannot be committed', () => {
    const ignored = spawnSync('git', ['check-ignore', '-q', 'testing/e2e/.auth/member.json'], { cwd: REPO_ROOT });
    expect(ignored.status).toBe(0);
  });
});
