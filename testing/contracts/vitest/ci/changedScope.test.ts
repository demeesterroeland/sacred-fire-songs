import { describe, expect, it } from 'vitest';
import { decide, isDocsFile, scopeOf } from '../../../../scripts/cicd/lib/changedScope.mjs';

/**
 * Change classifier for smart CI gating (Chore 12.1.3, #934).
 * It decides whether the heavy steps of db, build, e2e and the develop image build run.
 * Every doubt means a full run: only a pull request (or a develop push, for the image) whose
 * changes are known and are all documentation may skip them; a draft pull request skips them
 * under a check name that is not the required one.
 */
describe('changed scope: what counts as documentation', () => {
  it.each([
    'docs/guides/development-workflow.md',
    'docs/design/application-analysis&design.md',
    'docs/design/screens/screen1.html',
    'docs/logbook/sessions/2026-12-10-934-smart-ci-gating.md',
    'docs/design/changelog.d/934-smart-ci-gating.md',
    'README.md',
    'AGENTS.md',
    'TESTING.md',
    'CHANGELOG.md',
    '.github/pull_request_template.md',
    '.claude/commands/start-story.md',
    'testing/test-rules.md',
    'scripts/README.md',
  ])('takes %s as documentation', (file) => {
    expect(isDocsFile(file)).toBe(true);
  });

  it.each([
    // Generated from the migrations; the db job checks it.
    'docs/design/db-schema.sql',
    // Auth e-mail templates: supabase/config.toml and the app render them.
    'docs/design/emails/invite.html',
    'docs/design/emails/README.md',
    // Markdown inside code the app ships or the database reads.
    'app/help/page.md',
    'lib/songs/README.md',
    'components/README.md',
    'supabase/README.md',
    'public/notes.md',
    'messages/README.md',
    'context/README.md',
    'hooks/README.md',
    // Not markdown, not under docs/.
    'app/page.tsx',
    'package.json',
    '.github/workflows/ci.yml',
    'LICENSE',
    'docs',
    'docs.md/x.ts',
    '',
  ])('does not take %s as documentation', (file) => {
    expect(isDocsFile(file)).toBe(false);
  });
});

describe('changed scope: the scope of a change', () => {
  it('is docs only when every file is documentation', () => {
    expect(scopeOf(['docs/guides/a.md', 'README.md'])).toEqual({
      docsOnly: true,
      touchesDb: false,
      touchesApp: false,
      touchesWorkflows: false,
    });
  });

  it('is not docs only when one file is code', () => {
    expect(scopeOf(['docs/guides/a.md', 'lib/chordUtils.ts']).docsOnly).toBe(false);
  });

  it('is never docs only for an empty list (nothing known)', () => {
    expect(scopeOf([]).docsOnly).toBe(false);
  });

  it.each([
    ['supabase/migrations/20261210_x.sql', 'touchesDb'],
    ['docs/design/db-schema.sql', 'touchesDb'],
    ['docs/design/emails/invite.html', 'touchesDb'],
    ['scripts/db/setup-test-db.mjs', 'touchesDb'],
    ['app/page.tsx', 'touchesApp'],
    ['lib/chordUtils.ts', 'touchesApp'],
    ['components/SongCard.tsx', 'touchesApp'],
    ['messages/nl.ts', 'touchesApp'],
    ['public/icon.png', 'touchesApp'],
    ['proxy.ts', 'touchesApp'],
    ['next.config.ts', 'touchesApp'],
    ['package.json', 'touchesApp'],
    ['package-lock.json', 'touchesApp'],
    ['Dockerfile', 'touchesApp'],
    ['.github/workflows/ci.yml', 'touchesWorkflows'],
    ['.github/actions/x/action.yml', 'touchesWorkflows'],
    ['scripts/cicd/lib/changedScope.mjs', 'touchesWorkflows'],
  ] as const)('marks %s as %s', (file, flag) => {
    expect(scopeOf([file])[flag]).toBe(true);
  });
});

describe('changed scope: the decision (fails closed)', () => {
  const docs = ['docs/guides/a.md', 'README.md'];
  const code = ['docs/guides/a.md', 'app/page.tsx'];

  it('skips the heavy steps of a docs-only pull request', () => {
    expect(decide({ event: 'pull_request', draft: false, files: docs, skipOn: 'pull_request' })).toMatchObject({
      heavy: false,
      reason: 'docs-only',
    });
  });

  it('runs the heavy steps of a pull request that changes code', () => {
    expect(decide({ event: 'pull_request', draft: false, files: code, skipOn: 'pull_request' })).toMatchObject({
      heavy: true,
      reason: 'code',
    });
  });

  it('skips the heavy steps of a draft pull request, also when it changes code', () => {
    expect(decide({ event: 'pull_request', draft: true, files: code, skipOn: 'pull_request' })).toMatchObject({
      heavy: false,
      reason: 'draft',
    });
    expect(decide({ event: 'pull_request', draft: true, files: null, skipOn: 'pull_request' }).heavy).toBe(false);
  });

  it('only takes a draft as a draft for a pull request event', () => {
    expect(decide({ event: 'push', draft: true, files: code, skipOn: 'pull_request' }).heavy).toBe(true);
  });

  it('runs everything when the changed files are unknown', () => {
    expect(decide({ event: 'pull_request', draft: false, files: null, skipOn: 'pull_request' })).toMatchObject({
      heavy: true,
      reason: 'unknown-diff',
    });
    expect(decide({ event: 'pull_request', draft: false, files: [], skipOn: 'pull_request' }).heavy).toBe(true);
  });

  it.each(['push', 'schedule', 'workflow_dispatch', 'workflow_call', 'release', ''])(
    'runs everything on a %s event when only pull requests may skip',
    (event) => {
      expect(decide({ event, draft: false, files: docs, skipOn: 'pull_request' })).toMatchObject({
        heavy: true,
        reason: 'event',
      });
    },
  );

  it('lets a docs-only push skip only when the workflow asks for it (the develop image build)', () => {
    expect(decide({ event: 'push', draft: false, files: docs, skipOn: 'push' }).heavy).toBe(false);
    expect(decide({ event: 'pull_request', draft: false, files: docs, skipOn: 'push' }).heavy).toBe(true);
  });

  it.each([undefined, '', 'none', 'all'])('never skips with skipOn %s', (skipOn) => {
    expect(decide({ event: 'pull_request', draft: false, files: docs, skipOn }).heavy).toBe(true);
    expect(decide({ event: 'pull_request', draft: true, files: docs, skipOn }).heavy).toBe(true);
  });

  it('reports the scope with the decision', () => {
    expect(decide({ event: 'pull_request', draft: false, files: code, skipOn: 'pull_request' }).scope).toMatchObject({
      docsOnly: false,
      touchesApp: true,
    });
  });
});
