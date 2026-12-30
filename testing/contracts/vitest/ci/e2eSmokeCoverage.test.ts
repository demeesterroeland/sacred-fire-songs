import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT, readRepoFile, repoFileExists } from '../../../support/workflowContract';

// Story 10.1.14 (#797): pull requests run only the `@smoke` tests. So that the
// smoke set cannot shrink silently, every Playwright spec file has at least one
// `@smoke` test or is listed on purpose in testing/e2e/nightly-only.txt (full run only).
const LIST = 'testing/e2e/nightly-only.txt';

function specFiles(dir = 'testing/e2e'): string[] {
  return readdirSync(path.join(REPO_ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return specFiles(rel);
    return entry.name.endsWith('.spec.ts') ? [rel] : [];
  });
}

function nightlyOnly(): string[] {
  return readRepoFile(LIST)
    .split('\n')
    .map((line) => line.replace(/#.*$/, '').trim())
    .filter(Boolean);
}

const hasSmoke = (file: string) => readRepoFile(file).includes('@smoke');

describe('E2E smoke coverage contract (#797)', () => {
  it('has a committed nightly-only list', () => {
    expect(repoFileExists(LIST), `${LIST} must exist`).toBe(true);
  });

  it('every spec file has a @smoke test or is listed as nightly-only', () => {
    const listed = new Set(nightlyOnly());
    const uncovered = specFiles().filter((f) => !hasSmoke(f) && !listed.has(f));
    expect(uncovered, `add a @smoke test or list these in ${LIST}`).toEqual([]);
  });

  it('lists only spec files that exist and have no @smoke test', () => {
    const specs = new Set(specFiles());
    const stale = nightlyOnly().filter((f) => !specs.has(f) || hasSmoke(f));
    expect(stale, `remove these stale entries from ${LIST}`).toEqual([]);
  });

  it('lists every file once, sorted', () => {
    const entries = nightlyOnly();
    expect(entries).toEqual([...new Set(entries)].sort());
  });
});
