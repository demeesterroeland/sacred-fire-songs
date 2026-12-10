import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { changedFiles, decide, isDocsFile, scopeOf } from '../../../../scripts/cicd/lib/changedScope.mjs';
import { loadWorkflow, REPO_ROOT } from '../../../support/workflowContract';

const SCRIPT = path.join(REPO_ROOT, 'scripts/cicd/lib/changedScope.mjs');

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
    // The pipeline itself: any change to .github/ or scripts/cicd/ runs everything (#934 review, S1).
    '.github/pull_request_template.md',
    '.github/ISSUE_TEMPLATE/bug_report.md',
    '.github/rulesets/README.md',
    'scripts/cicd/README.md',
    'scripts/cicd/lib/notes.md',
    // Code the heavy jobs run, build or test (review S2).
    'supabase/migrations/20261210000000_x.sql',
    'supabase/seed.sql',
    'supabase/config.toml',
    'scripts/db/setup-test-db.mjs',
    'testing/unit/tests/app/actions/accessTokens.test.ts',
    'testing/e2e/tests/a11y/audit.spec.ts',
    'testing/bdd/features/cicd/smart-ci-gating.feature',
    'testing/e2e/fixtures/songs.json',
    'vitest.config.ts',
    'playwright.config.ts',
    'next.config.ts',
    'postcss.config.mjs',
    'schema.sql',
    'notes.sql',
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
    ['.github/pull_request_template.md', 'touchesWorkflows'],
    ['.github/rulesets/develop.json', 'touchesWorkflows'],
    ['scripts/cicd/README.md', 'touchesWorkflows'],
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

  it('runs everything when a pull request touches the pipeline, even with Markdown only', () => {
    for (const file of ['.github/pull_request_template.md', 'scripts/cicd/README.md']) {
      expect(decide({ event: 'pull_request', draft: false, files: [...docs, file], skipOn: 'pull_request' })).toMatchObject({
        heavy: true,
        reason: 'code',
      });
    }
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

/** A throwaway repository with develop and a work branch, as a pull request checkout sees it. */
function scratchRepo() {
  const dir = mkdtempSync(path.join(tmpdir(), 'changed-scope-'));
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', ...args], { cwd: dir, env, encoding: 'utf8' }).trim();
  const write = (file: string, text = 'x\n') => {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  };
  const commit = (message: string) => {
    git('add', '-A');
    git('commit', '-q', '-m', message);
    return git('rev-parse', 'HEAD');
  };
  git('init', '-q', '-b', 'develop');
  write('README.md');
  write('app/page.tsx');
  const base = commit('base');
  /** The merge commit GitHub checks out for a pull request (refs/pull/N/merge): base first, head second. */
  const mergeCommit = (head: string) => {
    git('checkout', '-q', '--detach', base);
    git('merge', '-q', '--no-ff', '-m', 'merge', head);
    return git('rev-parse', 'HEAD');
  };
  return { dir, git, write, commit, base, mergeCommit, remove: () => rmSync(dir, { recursive: true, force: true }) };
}

describe('changed scope: the changed files, from git', () => {
  const repo = scratchRepo();
  afterAll(() => repo.remove());

  repo.git('checkout', '-q', '-b', 'docs-branch', repo.base);
  repo.write('docs/guides/a.md');
  const docsHead = repo.commit('docs');
  repo.git('checkout', '-q', '-b', 'move-branch', repo.base);
  mkdirSync(path.join(repo.dir, 'lib'));
  repo.git('mv', 'README.md', 'lib/README.ts');
  const moveHead = repo.commit('move');
  const docsMerge = repo.mergeCommit(docsHead);

  it('takes the files of a pull request from its merge commit (first parent = base, second = head)', () => {
    repo.git('checkout', '-q', '--detach', docsMerge);
    expect(changedFiles({ cwd: repo.dir, event: 'pull_request', prHeadSha: docsHead })).toEqual(['docs/guides/a.md']);
  });

  it('lists both sides of a rename, so moving documentation into code is code', () => {
    repo.mergeCommit(moveHead);
    expect(changedFiles({ cwd: repo.dir, event: 'pull_request', prHeadSha: moveHead })?.sort()).toEqual(['README.md', 'lib/README.ts']);
  });

  it('knows nothing when the second parent is not the head of the pull request', () => {
    repo.git('checkout', '-q', '--detach', docsMerge);
    expect(changedFiles({ cwd: repo.dir, event: 'pull_request', prHeadSha: moveHead })).toBeNull();
    expect(changedFiles({ cwd: repo.dir, event: 'pull_request', prHeadSha: '' })).toBeNull();
    expect(changedFiles({ cwd: repo.dir, event: 'pull_request', prHeadSha: undefined })).toBeNull();
  });

  it('knows nothing when a pull request checkout is not a merge commit', () => {
    repo.git('checkout', '-q', '--detach', docsHead);
    expect(changedFiles({ cwd: repo.dir, event: 'pull_request', prHeadSha: docsHead })).toBeNull();
  });

  it('takes the files of a push from its first parent, which must be the previous tip', () => {
    repo.git('checkout', '-q', '--detach', docsHead);
    expect(changedFiles({ cwd: repo.dir, event: 'push', before: repo.base })).toEqual(['docs/guides/a.md']);
    // A merge commit pushed to develop (the back-merge): its changes against the old tip.
    repo.git('checkout', '-q', '--detach', docsMerge);
    expect(changedFiles({ cwd: repo.dir, event: 'push', before: repo.base })).toEqual(['docs/guides/a.md']);
  });

  it('knows nothing for a push of more than one commit, a new branch or no before', () => {
    repo.git('checkout', '-q', '--detach', docsHead);
    expect(changedFiles({ cwd: repo.dir, event: 'push', before: docsHead })).toBeNull();
    expect(changedFiles({ cwd: repo.dir, event: 'push', before: '0'.repeat(40) })).toBeNull();
    expect(changedFiles({ cwd: repo.dir, event: 'push', before: undefined })).toBeNull();
  });

  it('knows nothing for any other event', () => {
    repo.git('checkout', '-q', '--detach', docsMerge);
    for (const event of ['schedule', 'workflow_dispatch', 'release', '']) {
      expect(changedFiles({ cwd: repo.dir, event, prHeadSha: docsHead, before: repo.base })).toBeNull();
    }
  });

  it('knows nothing in a shallow clone without the parents', () => {
    const shallow = mkdtempSync(path.join(tmpdir(), 'changed-scope-shallow-'));
    try {
      execFileSync('git', ['clone', '-q', '--depth', '1', '--branch', 'move-branch', `file://${repo.dir}`, shallow]);
      expect(changedFiles({ cwd: shallow, event: 'push', before: repo.base })).toBeNull();
    } finally {
      rmSync(shallow, { recursive: true, force: true });
    }
  });

  it('knows nothing outside a git repository', () => {
    const empty = mkdtempSync(path.join(tmpdir(), 'changed-scope-none-'));
    try {
      expect(changedFiles({ cwd: empty, event: 'pull_request', prHeadSha: docsHead })).toBeNull();
    } finally {
      rmSync(empty, { recursive: true, force: true });
    }
  });
});

describe('changed scope: the command line (step outputs)', () => {
  const repo = scratchRepo();
  afterAll(() => repo.remove());
  repo.git('checkout', '-q', '-b', 'docs-branch', repo.base);
  repo.write('docs/guides/a.md');
  const docsHead = repo.commit('docs');
  repo.git('checkout', '-q', '-b', 'code-branch', repo.base);
  repo.write('lib/a.ts');
  const codeHead = repo.commit('code');

  function cli(head: string, env: Record<string, string>) {
    repo.mergeCommit(head);
    const out = path.join(repo.dir, '..', `${path.basename(repo.dir)}-output`);
    writeFileSync(out, '');
    const result = spawnSync(process.execPath, [SCRIPT], {
      cwd: repo.dir,
      encoding: 'utf8',
      env: { PATH: process.env.PATH ?? '', GITHUB_OUTPUT: out, ...env },
    });
    const outputs = Object.fromEntries(
      readFileSync(out, 'utf8')
        .split('\n')
        .filter(Boolean)
        .map((line) => line.split('=') as [string, string]),
    );
    rmSync(out, { force: true });
    return { status: result.status, outputs, stdout: result.stdout };
  }

  it('writes heavy=false and the scope for a docs-only pull request', () => {
    const { status, outputs } = cli(docsHead, { EVENT_NAME: 'pull_request', PR_DRAFT: 'false', PR_HEAD_SHA: docsHead, SCOPE_SKIP_ON: 'pull_request' });
    expect(status).toBe(0);
    expect(outputs).toEqual({
      heavy: 'false',
      reason: 'docs-only',
      docs_only: 'true',
      touches_db: 'false',
      touches_app: 'false',
      touches_workflows: 'false',
    });
  });

  it('writes heavy=true for a pull request that changes code', () => {
    const { outputs } = cli(codeHead, { EVENT_NAME: 'pull_request', PR_DRAFT: 'false', PR_HEAD_SHA: codeHead, SCOPE_SKIP_ON: 'pull_request' });
    expect(outputs).toMatchObject({ heavy: 'true', reason: 'code', touches_app: 'true' });
  });

  it('writes heavy=false for a draft, and says so', () => {
    const { outputs, stdout } = cli(codeHead, { EVENT_NAME: 'pull_request', PR_DRAFT: 'true', PR_HEAD_SHA: codeHead, SCOPE_SKIP_ON: 'pull_request' });
    expect(outputs).toMatchObject({ heavy: 'false', reason: 'draft' });
    expect(stdout).toMatch(/::notice/);
  });

  it('fails closed (heavy=true) without event data', () => {
    const { status, outputs } = cli(docsHead, {});
    expect(status).toBe(0);
    expect(outputs).toMatchObject({ heavy: 'true', reason: 'event' });
  });

  it('fails closed (heavy=true) when the head of the pull request does not match', () => {
    const { outputs } = cli(docsHead, { EVENT_NAME: 'pull_request', PR_DRAFT: 'false', PR_HEAD_SHA: codeHead, SCOPE_SKIP_ON: 'pull_request' });
    expect(outputs).toMatchObject({ heavy: 'true', reason: 'unknown-diff' });
  });
});

/**
 * Review finding S1 (#934): the workflows run the classifier of the base commit, so a pull request that
 * changes the classifier cannot classify itself as documentation. Runs the exact `run:` of the step.
 */
describe('changed scope: the workflow step runs the classifier of the base commit', () => {
  const runStep = loadWorkflow('ci.yml').jobs.db?.steps?.find((s) => s.id === 'scope')?.run ?? 'exit 99';
  const liar = "import { appendFileSync } from 'node:fs';\nappendFileSync(process.env.GITHUB_OUTPUT, 'heavy=false\\n');\n";

  function step(repo: ReturnType<typeof scratchRepo>, env: Record<string, string>) {
    const temp = mkdtempSync(path.join(tmpdir(), 'changed-scope-runner-'));
    const out = path.join(temp, 'output');
    writeFileSync(out, '');
    const result = spawnSync('bash', ['-e', '-c', runStep], {
      cwd: repo.dir,
      encoding: 'utf8',
      env: { PATH: process.env.PATH ?? '', GITHUB_OUTPUT: out, RUNNER_TEMP: temp, ...env },
    });
    const outputs = readFileSync(out, 'utf8');
    rmSync(temp, { recursive: true, force: true });
    return { status: result.status, outputs, stderr: result.stderr };
  }

  /** A repository whose base has the real classifier, and a pull request that replaces it with one that always skips. */
  function repoWithLyingPullRequest({ classifierAtBase }: { classifierAtBase: boolean }) {
    const repo = scratchRepo();
    if (classifierAtBase) {
      repo.write('scripts/cicd/lib/changedScope.mjs', readFileSync(SCRIPT, 'utf8'));
      repo.commit('classifier');
    }
    const base = repo.git('rev-parse', 'HEAD');
    repo.git('checkout', '-q', '-b', 'liar', base);
    repo.write('scripts/cicd/lib/changedScope.mjs', liar);
    repo.write('lib/a.ts');
    const head = repo.commit('liar');
    repo.git('checkout', '-q', '--detach', base);
    repo.git('merge', '-q', '--no-ff', '-m', 'merge', head);
    return { repo, head };
  }

  const pr = (head: string) => ({ EVENT_NAME: 'pull_request', PR_DRAFT: 'false', PR_HEAD_SHA: head, SCOPE_SKIP_ON: 'pull_request' });

  it('runs the base copy: a pull request that changes the classifier cannot skip', () => {
    const { repo, head } = repoWithLyingPullRequest({ classifierAtBase: true });
    try {
      const { status, outputs } = step(repo, pr(head));
      expect(status).toBe(0);
      expect(outputs).toContain('heavy=true');
      expect(outputs).not.toContain('heavy=false');
    } finally {
      repo.remove();
    }
  });

  it('writes nothing (so every heavy step runs) when the base has no classifier', () => {
    const { repo, head } = repoWithLyingPullRequest({ classifierAtBase: false });
    try {
      const { status, outputs } = step(repo, pr(head));
      expect(status).toBe(0);
      expect(outputs).toBe('');
    } finally {
      repo.remove();
    }
  });

  // Re-review nit (#934): a base classifier that crashes must not turn db, build and e2e red on every
  // later pull request, the one that fixes it included. It writes nothing, so every heavy step runs.
  it('passes and writes nothing (so every heavy step runs) when the base classifier crashes', () => {
    const repo = scratchRepo();
    try {
      repo.write('scripts/cicd/lib/changedScope.mjs', "throw new Error('broken classifier');\n");
      repo.commit('broken classifier');
      const base = repo.git('rev-parse', 'HEAD');
      repo.git('checkout', '-q', '-b', 'fix', base);
      repo.write('scripts/cicd/lib/changedScope.mjs', readFileSync(SCRIPT, 'utf8'));
      const head = repo.commit('fix');
      repo.git('checkout', '-q', '--detach', base);
      repo.git('merge', '-q', '--no-ff', '-m', 'merge', head);
      const { status, outputs } = step(repo, pr(head));
      expect(status).toBe(0);
      expect(outputs).toBe('');
    } finally {
      repo.remove();
    }
  });

  it.each([
    ['the checkout is not the merge commit of the pull request', 'head'],
    ['the head of the pull request is not the second parent', 'other'],
    ['the head of the pull request is unknown', 'none'],
  ] as const)('writes nothing when %s', (_label, mode) => {
    const { repo, head } = repoWithLyingPullRequest({ classifierAtBase: true });
    try {
      if (mode === 'head') repo.git('checkout', '-q', '--detach', head);
      const sha = mode === 'other' ? repo.base : mode === 'none' ? '' : head;
      const { status, outputs } = step(repo, pr(sha));
      expect(status).toBe(0);
      expect(outputs).toBe('');
    } finally {
      repo.remove();
    }
  });
});
