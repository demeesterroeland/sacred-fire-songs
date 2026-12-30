import { describe, expect, it } from 'vitest';
import { checkTddTrail } from '../../../../scripts/cicd/lib/tddTrail.mjs';

// Warning-only TDD trail check run by the `pr-policy` job of .github/workflows/pr-lint.yml.
// Rule: AGENTS.md "Red → green commits". The check never fails a PR; it only warns.

const CODE = ['lib/songs/serverQueries.ts', 'docs/guides/x.md'];
const RED = 'test(songs): red – suggest a version of another song';
const GREEN = 'feat(songs): green – suggest a version of another song';

const base = { head: 'feat/598-versions', body: '', files: CODE, commits: [RED, GREEN] };

describe('checkTddTrail', () => {
  it('does not warn when a red commit comes before the first green commit', () => {
    expect(checkTddTrail(base).warn).toBe(false);
  });

  it('accepts a fix green commit and a plain hyphen in the subject', () => {
    const r = checkTddTrail({
      ...base,
      commits: ['test(a11y): red - focus moves into the drawer', 'fix(a11y): green - focus moves into the drawer'],
    });
    expect(r.warn).toBe(false);
  });

  it('warns when there is a green commit but no red commit', () => {
    const r = checkTddTrail({ ...base, commits: [GREEN] });
    expect(r.warn).toBe(true);
    expect(r.reason).toMatch(/red/i);
  });

  it('warns when the commits contain neither red nor green subjects', () => {
    const r = checkTddTrail({ ...base, commits: ['feat(songs): suggest versions', 'fix: typo'] });
    expect(r.warn).toBe(true);
    expect(r.reason).toMatch(/red/i);
  });

  it('warns when the red commit comes after the first green commit', () => {
    const r = checkTddTrail({ ...base, commits: [GREEN, RED] });
    expect(r.warn).toBe(true);
    expect(r.reason).toMatch(/before/i);
  });

  it.each([['app/page.tsx'], ['components/Foo.tsx'], ['lib/x.ts'], ['supabase/migrations/1_a.sql']])(
    'checks PRs that touch %s',
    (file) => {
      expect(checkTddTrail({ ...base, files: [file], commits: [GREEN] }).warn).toBe(true);
    },
  );

  it.each([[['docs/guides/x.md', 'AGENTS.md', '.github/workflows/pr-lint.yml', 'scripts/cicd/lib/a.mjs', 'testing/unit/tests/a.test.ts']]])(
    'does not warn for docs, config, CI, scripts and test-only changes',
    (files) => {
      expect(checkTddTrail({ ...base, files, commits: ['docs: x'] }).warn).toBe(false);
    },
  );

  it('does not warn when the PR body has a "TDD: exempt" line with a reason', () => {
    const body = 'Summary\n\nTDD: exempt – covered by the existing contract tests\n';
    expect(checkTddTrail({ ...base, body, commits: ['feat: x'] }).warn).toBe(false);
  });

  it('matches the exempt marker case-insensitively', () => {
    expect(checkTddTrail({ ...base, body: 'tdd: Exempt: pure refactor', commits: ['feat: x'] }).warn).toBe(false);
  });

  it('warns when "TDD: exempt" has no reason', () => {
    const r = checkTddTrail({ ...base, body: 'TDD: exempt\nsome other line', commits: ['feat: x'] });
    expect(r.warn).toBe(true);
  });

  it.each([['dependabot/npm_and_yarn/next-16.1.0'], ['release-please--branches--main'], ['main']])(
    'skips the %s head',
    (head) => {
      expect(checkTddTrail({ ...base, head, commits: ['chore(deps): bump'] }).warn).toBe(false);
    },
  );

  it('tolerates missing optional input', () => {
    expect(checkTddTrail({ head: 'feat/1-x', body: undefined, files: [], commits: [] }).warn).toBe(false);
  });
});
