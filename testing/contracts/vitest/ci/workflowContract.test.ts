import { describe, expect, it } from 'vitest';
import {
  actionRefs,
  checkNameFor,
  skippedCheckNameFor,
  evaluateExpression,
  eventContexts,
  globMatch,
  isPinnedToSha,
  jobNames,
  listWorkflows,
  loadWorkflow,
  parseWorkflow,
  runsCommand,
  stepIndex,
  triggerBranches,
  triggerTypes,
  triggersOnAllBranches,
  triggersOnBranch,
  usesEnvironment,
  workflowExists,
} from '../../../support/workflowContract';

// Contract-test helpers for Epic 5.1 (Gitflow CI/CD). Story-specific contracts
// live in testing/bdd/features/cicd/gitflow-cicd.feature (Cucumber profile "ci").

const FIXTURE = `
name: Fixture
on:
  push:
    branches: ["main", "feat/**"]
  pull_request:
    branches: [develop]
  release:
    types: [published]
permissions:
  contents: read
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567
      - run: npm ci
  deploy:
    needs: build
    environment: Production
    runs-on: ubuntu-latest
    steps:
      - uses: docker/login-action@v3
      - uses: ./.github/actions/local
      - run: supabase db push --include-all
      - run: docker compose up -d
`;

describe('workflowContract helpers', () => {
  const wf = parseWorkflow('fixture.yml', FIXTURE);

  it('reads triggers and branch filters', () => {
    expect(triggersOnBranch(wf, 'push', 'main')).toBe(true);
    expect(triggersOnBranch(wf, 'push', 'feat/300-x')).toBe(true);
    expect(triggersOnBranch(wf, 'push', 'develop')).toBe(false);
    expect(triggersOnBranch(wf, 'pull_request', 'develop')).toBe(true);
    expect(triggersOnAllBranches(wf, 'push')).toBe(false);
    expect(triggerTypes(wf, 'release')).toEqual(['published']);
  });

  it('treats a trigger without branch filter as all branches', () => {
    const all = parseWorkflow('all.yml', 'on: [push, pull_request]\njobs: {}\n');
    expect(triggersOnAllBranches(all, 'push')).toBe(true);
    expect(triggersOnBranch(all, 'pull_request', 'anything/at-all')).toBe(true);
  });

  it('matches GitHub branch globs', () => {
    expect(globMatch('feat/*', 'feat/300-x')).toBe(true);
    expect(globMatch('feat/*', 'feat/a/b')).toBe(false);
    expect(globMatch('**', 'feat/a/b')).toBe(true);
    expect(globMatch('main', 'main')).toBe(true);
    expect(globMatch('main', 'mainline')).toBe(false);
  });

  it('reads jobs, environments and run commands in order', () => {
    expect(jobNames(wf)).toEqual(['build', 'deploy']);
    expect(usesEnvironment(wf, 'Production')).toBe(true);
    expect(usesEnvironment(wf, 'Staging')).toBe(false);
    expect(runsCommand(wf, 'supabase db push')).toBe(true);
    expect(stepIndex(wf, 'supabase db push')).toBeLessThan(stepIndex(wf, 'docker compose up'));
  });

  it('detects SHA-pinned third-party actions and ignores local actions', () => {
    const refs = actionRefs(wf);
    expect(refs).toEqual([
      'actions/checkout@0123456789abcdef0123456789abcdef01234567',
      'docker/login-action@v3',
    ]);
    expect(refs.map(isPinnedToSha)).toEqual([true, false]);
  });
});

describe('current repository workflows', () => {
  it('all parse as YAML with triggers and jobs', () => {
    const files = listWorkflows();
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const wf = loadWorkflow(file);
      expect(Object.keys(wf.on).length, `${file} triggers`).toBeGreaterThan(0);
      expect(jobNames(wf).length, `${file} jobs`).toBeGreaterThan(0);
    }
  });

  it('runs Release Please only on main (Gitflow: releases are cut from main)', () => {
    const wf = loadWorkflow('release-please.yml');
    expect(triggersOnBranch(wf, 'push', 'main')).toBe(true);
    expect(triggersOnBranch(wf, 'push', 'develop')).toBe(false);
  });

  it('opens the release PR against main, not the default branch (develop)', () => {
    const wf = loadWorkflow('release-please.yml') as { jobs: Record<string, { steps?: { uses?: string; with?: Record<string, unknown> }[] }> };
    const step = Object.values(wf.jobs)
      .flatMap((job) => job.steps ?? [])
      .find((s) => s.uses?.startsWith('googleapis/release-please-action'));
    expect(step?.with?.['target-branch']).toBe('main');
  });

  // #932: a bare `push:` ran every CI job twice for each push to a branch with an open PR.
  it('runs CI on push only for develop and main, and on every pull request into them', () => {
    const wf = loadWorkflow('ci.yml');
    expect(triggerBranches(wf, 'push')).toEqual(['develop', 'main']);
    expect(triggersOnBranch(wf, 'push', 'feat/example')).toBe(false);
    expect(triggerBranches(wf, 'pull_request')).toEqual(['develop', 'main']);
    expect(Object.keys(wf.on).sort()).toEqual(['pull_request', 'push', 'workflow_call', 'workflow_dispatch']);
  });

  it('runs the E2E smoke on pull requests into develop and main', () => {
    const wf = loadWorkflow('e2e.yml');
    expect(triggersOnBranch(wf, 'pull_request', 'develop')).toBe(true);
    expect(triggersOnBranch(wf, 'pull_request', 'main')).toBe(true);
  });

  it('defines a db job running pgTAP, @seed BDD scenarios, and the check that db-schema.sql matches the migrations', () => {
    const wf = loadWorkflow('ci.yml');
    const db = wf.jobs.db;
    expect(db, 'ci.yml must define a db job').toHaveProperty('steps');

    const steps = db?.steps ?? [];
    const uses = steps.map((s) => s.uses).filter((u): u is string => Boolean(u));
    const runs = steps.map((s) => s.run ?? '').join('\n');

    expect(uses.some((u) => u.startsWith('supabase/setup-cli@'))).toBe(true);
    expect(runs).toContain('supabase start');
    expect(runs).toContain('supabase db reset');
    expect(runs).toContain('npm run test:db');
    expect(runs).toContain('npm run test:bdd:seed');
    // #821: the reference is generated; the job builds it again from the migrations and fails on any difference.
    expect(runs).toContain('npm run db:schema -- --check');
    // Only the migrations install a database: nothing loads the reference file into one.
    expect(runs).not.toMatch(/-f\s+docs\/design\/db-schema\.sql/);
    expect(steps.map((s) => s.name ?? '')).not.toContain('Verify fresh-install db-schema.sql');
  });

  it('reports missing workflows instead of crashing', () => {
    expect(workflowExists('does-not-exist.yml')).toBe(false);
    expect(() => loadWorkflow('does-not-exist.yml')).toThrow(/does not exist/);
  });
});

describe('job names per event (#944 review B1)', () => {
  const ctx = (event_name: string, base_ref = '', draft?: boolean) => ({
    event_name,
    ref: 'refs/heads/develop',
    base_ref,
    event: draft === undefined ? {} : { pull_request: { draft } },
  });

  it('evaluates the && / || idiom the way GitHub does', () => {
    const expr = "github.event.pull_request.draft == true && 'x (draft)' || 'x'";
    expect(evaluateExpression(expr, ctx('pull_request', 'main', true))).toBe('x (draft)');
    expect(evaluateExpression(expr, ctx('pull_request', 'main', false))).toBe('x');
    // No pull request: draft is null, and null == true is false.
    expect(evaluateExpression(expr, ctx('schedule'))).toBe('x');
  });

  it('supports !=, !, parentheses and loose comparison', () => {
    expect(evaluateExpression("github.event_name != 'pull_request'", ctx('schedule'))).toBe(true);
    expect(evaluateExpression("!(github.base_ref == 'MAIN')", ctx('pull_request', 'main', false))).toBe(false);
    expect(evaluateExpression('github.event.pull_request.draft != true', ctx('schedule'))).toBe(true);
    expect(evaluateExpression('null == false', ctx('schedule'))).toBe(true);
  });

  it('refuses what it cannot evaluate, instead of guessing', () => {
    expect(() => evaluateExpression('always()', ctx('schedule'))).toThrow(/not supported/);
    expect(() => evaluateExpression('matrix.shard', ctx('schedule'))).toThrow(/unsupported context/);
  });

  it('renders the check name of a job: its name, or its id; a matrix job never carries a plain name', () => {
    expect(checkNameFor('lint', {}, ctx('push'))).toBe('lint');
    expect(checkNameFor('db', { name: "${{ github.event_name == 'push' && 'db' || 'other' }}" }, ctx('push'))).toBe('db');
    expect(checkNameFor('e2e-full', { strategy: { matrix: { shard: [1] } } } as never, ctx('push'))).toBe('e2e-full (matrix)');
  });

  it('lists every event of a workflow, pull requests per base and draft state', () => {
    const wf = parseWorkflow('x.yml', 'on:\n  pull_request:\n  schedule:\n    - cron: "0 2 * * *"\njobs: {}\n');
    expect(eventContexts(wf).map((c) => c.label)).toEqual([
      'pull_request into develop',
      'pull_request into develop (draft)',
      'pull_request into main',
      'pull_request into main (draft)',
      'schedule on develop',
      'schedule on main',
    ]);
  });

  it('names a skipped job after its unevaluated expression, the way GitHub shows it', () => {
    expect(skippedCheckNameFor('x', { name: "${{ github.event_name == 'push' && 'x' || 'y' }}" })).toBe(
      "github.event_name == 'push' && 'x' || 'y'",
    );
    expect(skippedCheckNameFor('lint', {})).toBe('lint');
    expect(skippedCheckNameFor('build', { name: 'image' })).toBe('image');
  });
});
