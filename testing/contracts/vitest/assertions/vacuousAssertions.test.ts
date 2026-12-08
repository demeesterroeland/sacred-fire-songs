// #697: every test must be able to fail for the right reason.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { findDataSkips, findTautologies, findWeakPresence } from '../../../support/vacuousAssertions';

// The whole-repo scans parse every test file: give them room on a busy CI runner.
const SCAN_TIMEOUT = 60_000;

const REPO_ROOT = path.resolve(__dirname, '../../../..');

/**
 * Skips that depend on the environment the suite runs in, never on seed data. Do not add an entry for a
 * missing song, row or account: assert it with a message, so the run fails instead of passing vacuously.
 */
const ENVIRONMENT_SKIPS: Record<string, string[]> = {
  'testing/e2e/tests/admin/invite-flow.spec.ts': [
    'no local mail catcher',
    'the app under test has no SUPABASE_SECRET_KEY / SITE_URL',
    'the local stack still renders the default invite template: restart it (npx supabase stop && npx supabase start)',
  ],
  'testing/e2e/tests/auth/magic-link-proxy.spec.ts': ['no local mail catcher'],
  'testing/e2e/tests/profile/role-badge.spec.ts': ['needs the local Supabase URL and publishable key'], // CI asserts both first
  'testing/e2e/tests/recording/recording.spec.ts': ['PREVIEW_URL is not set'],
};

function sources(dir: string): { file: string; source: string }[] {
  return readdirSync(path.join(REPO_ROOT, dir), { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(ts|tsx|mjs)$/.test(f))
    .map((f) => path.posix.join(dir, f.split(path.sep).join('/')))
    .sort()
    .map((file) => ({ file, source: readFileSync(path.join(REPO_ROOT, file), 'utf8') }));
}

describe('data-dependent Playwright skips', () => {
  it('reports a skip that hides a missing seed row', () => {
    const spec = `test('x', async () => { test.skip(!songId, 'no song in the seed'); });`;
    expect(findDataSkips('a.spec.ts', spec).map((v) => v.detail)).toEqual(['no song in the seed']);
  });

  it('accepts project scoping and listed environment skips', () => {
    const spec = `
      test.skip(testInfo.project.name !== 'chromium-desktop-headless', 'one browser is enough');
      test.skip(({ isMobile }) => isMobile, 'desktop only');
      test.skip(!url, 'PREVIEW_URL is not set');`;
    expect(findDataSkips('a.spec.ts', spec, ['PREVIEW_URL is not set'])).toEqual([]);
  });

  it('reports a project condition that also hides a missing seed row', () => {
    const spec = `
      test.skip(isMobile || !songId, 'desktop only');
      test.skip(!/mobile/.test(testInfo.project.name) || rows.length === 0, 'phone only');`;
    expect(findDataSkips('a.spec.ts', spec).map((v) => v.line)).toEqual([2, 3]);
  });

  it('reports testInfo.skip and skipped or fixme describe blocks', () => {
    const spec = `
      testInfo.skip(!songId, 'no song in the seed');
      test.describe.skip('reader', () => {});
      test.describe.fixme('player', () => {});`;
    expect(findDataSkips('a.spec.ts', spec).map((v) => v.line)).toEqual([2, 3, 4]);
  });

  it('accepts a test.fixme quarantine that names its app-bug issue, and nothing looser', () => {
    const spec = `
      test.fixme(true, '#811: the bell with an unread badge fails label-content-name-mismatch');
      test.skip(true, '#811: a skip is not a quarantine');
      test.fixme(true, 'see #811');
      test.fixme(!songId, '#813: history stays empty');`;
    expect(findDataSkips('a.spec.ts', spec).map((v) => v.line)).toEqual([3, 4, 5]);
  });

  it('no E2E spec skips because of missing data', () => {
    const specs = sources('testing/e2e');
    expect(specs.length, 'the scan found no Playwright files').toBeGreaterThan(50);
    const violations = specs.flatMap(({ file, source }) =>
      findDataSkips(file, source, ENVIRONMENT_SKIPS[file]).map((v) => `${file}:${v.line} ${v.detail}`),
    );
    expect(violations, 'assert the precondition with a message instead of test.skip').toEqual([]);
  }, SCAN_TIMEOUT);

  it('keeps no stale environment skip in the allow-list', () => {
    const stale = Object.entries(ENVIRONMENT_SKIPS).flatMap(([file, reasons]) => {
      const source = readFileSync(path.join(REPO_ROOT, file), 'utf8');
      return reasons.filter((r) => !source.includes(`'${r}'`)).map((r) => `${file}: ${r}`);
    });
    expect(stale).toEqual([]);
  });
});

describe('weak presence assertions', () => {
  it('reports toBeTruthy and toBeDefined on a value that is not a throwing query', () => {
    const spec = `
      expect(dict['a.key']).toBeTruthy();
      expect(sql.match(/x/), 'x').toBeDefined();
      expect(screen.queryByText('x')).toBeTruthy();`;
    expect(findWeakPresence('a.test.ts', spec).map((v) => v.line)).toEqual([2, 3, 4]);
  });

  it('accepts the throwing Testing Library queries and negations', () => {
    const spec = `
      expect(screen.getByRole('button', { name: label('x') })).toBeTruthy();
      expect(await screen.findByTestId('panel')).toBeTruthy();
      expect(within(screen.getAllByTestId('row')[1]).getByText(/Book 2/)).toBeTruthy();
      expect(getAllByText('x')).toBeDefined();
      expect(within(within(dialog).getByRole('button', { name: /^Share/ })).getByText('2')).toBeTruthy();
      expect(value).not.toBeDefined();`;
    expect(findWeakPresence('a.test.tsx', spec)).toEqual([]);
  });

  it('reports not.toBeUndefined, which accepts null like toBeDefined', () => {
    const spec = `
      expect(song, 'no song').not.toBeUndefined();`;
    expect(findWeakPresence('a.spec.ts', spec).map((v) => v.line)).toEqual([2]);
  });

  it('does not exempt Playwright locators in testing/e2e, which never throw', () => {
    const spec = `
      expect(page.getByRole('button')).toBeTruthy();`;
    expect(findWeakPresence('testing/e2e/tests/a.spec.ts', spec).map((v) => v.line)).toEqual([2]);
  });

  it('no test uses toBeTruthy or toBeDefined where it could assert a value', () => {
    const violations = sources('testing')
      .flatMap(({ file, source }) => findWeakPresence(file, source).map((v) => `${file}:${v.line} ${v.detail}`));
    expect(violations, 'assert the value, type or shape (toBe, toMatch, toBeInstanceOf, not.toBeNull)').toEqual([]);
  }, SCAN_TIMEOUT);
});

describe('tautological assertions', () => {
  it('reports a value compared with itself and a literal compared with a literal', () => {
    const spec = `
      expect(row.title).toBe(row.title);
      expect(true).toBe(true);
      expect('a').toEqual('b');`;
    expect(findTautologies('a.test.ts', spec).map((v) => v.line)).toEqual([2, 3, 4]);
  });

  it('accepts a repeated call, which checks that a function is stable', () => {
    const spec = `
      expect(slug('A')).toBe(slug('A'));
      expect(rows.length).toBe(2);
      expect(actual).not.toBe(actual);`;
    expect(findTautologies('a.test.ts', spec)).toEqual([]);
  });

  it('no test asserts a tautology', () => {
    const violations = sources('testing').flatMap(({ file, source }) =>
      findTautologies(file, source).map((v) => `${file}:${v.line} ${v.detail}`),
    );
    expect(violations).toEqual([]);
  }, SCAN_TIMEOUT);
});
