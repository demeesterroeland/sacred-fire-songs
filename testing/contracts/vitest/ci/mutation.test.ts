import { describe, expect, it } from 'vitest';
import eslintConfig from '../../../../eslint.config.mjs';
import {
  actionRefs,
  isPinnedToSha,
  loadWorkflow,
  readRepoFile,
  readRepoJson,
  repoFileExists,
  runsCommand,
  workflowExists,
} from '../../../support/workflowContract';

/**
 * Mutation testing with Stryker (Story 9.1.12, #694). Green tests only say that
 * the assertions pass; a mutation run says whether they could have failed.
 * The full run is nightly; pull requests only get a warning-only run on their changed
 * lines (mutationChanged.test.ts).
 */
interface StrykerConfig {
  testRunner?: string;
  mutate?: string[];
  coverageAnalysis?: string;
  reporters?: string[];
  htmlReporter?: { fileName?: string };
  jsonReporter?: { fileName?: string };
  tempDirName?: string;
  thresholds?: { high?: number; low?: number; break?: number | null };
  vitest?: { configFile?: string; dir?: string };
  disableTypeChecks?: boolean | string;
}

const STRYKER_PACKAGES = ['@stryker-mutator/core', '@stryker-mutator/vitest-runner'];

describe('Story 9.1.12 (#694): Stryker tooling', () => {
  const pkg = readRepoJson<{
    devDependencies: Record<string, string>;
    scripts: Record<string, string>;
  }>('package.json');
  const lock = readRepoJson<{ packages: Record<string, { version: string }> }>(
    'package-lock.json',
  );

  it('offers npm run test:mutation', () => {
    expect(pkg.scripts['test:mutation']).toBe('stryker run');
  });

  it.each(STRYKER_PACKAGES)('pins %s to the installed version', (name) => {
    expect(pkg.devDependencies[name]).toMatch(/^\d+\.\d+\.\d+$/);
    expect(pkg.devDependencies[name]).toBe(lock.packages[`node_modules/${name}`].version);
  });

  it('keeps the Stryker packages on one version (the runner peers on the exact core)', () => {
    const versions = STRYKER_PACKAGES.map((name) => pkg.devDependencies[name]);

    expect(versions.every(Boolean)).toBe(true);
    expect(new Set(versions).size).toBe(1);
  });

  it('lets Dependabot bump the Stryker packages in one pull request, majors too', () => {
    const raw = readRepoFile('.github/dependabot.yml');
    const groups = raw.slice(raw.indexOf('package-ecosystem: npm'));
    const found = groups.match(/\n {6}(\S+):\n {8}patterns: \[([^\]]*)\]/g) ?? [];
    const match = found.find((g) => g.includes('"@stryker-mutator/*"'));

    expect(match === undefined, 'a group with patterns ["@stryker-mutator/*"]').toBe(false);
    expect(match).not.toMatch(/update-types/);
    // Dependabot puts a dependency in the first matching group, so this one goes first.
    expect(groups.indexOf(match!)).toBeLessThan(groups.indexOf('npm-minor-and-patch:'));
  });
});

describe('Story 9.1.12 (#694): stryker.config.json', () => {
  const exists = repoFileExists('stryker.config.json');
  const config = exists ? readRepoJson<StrykerConfig>('stryker.config.json') : {};

  it('exists', () => {
    expect(exists).toBe(true);
  });

  it('runs the Vitest tests of the repository, with coverage analysis per test', () => {
    expect(config.testRunner).toBe('vitest');
    expect(config.coverageAnalysis).toBe('perTest');
    expect(config.vitest?.configFile).toBe('vitest.config.ts');
  });

  it('runs the unit tests only, in a sandbox whose sources are left as they are', () => {
    // The contract tests read workflows, docs and sources: they must not run in the sandbox,
    // where Stryker rewrites the mutated files. Vitest does not type-check, so nothing needs
    // the `// @ts-nocheck` header Stryker would otherwise add to every file.
    expect(config.vitest?.dir).toBe('testing/unit');
    expect(config.disableTypeChecks).toBe(false);
  });

  it('mutates pure logic only: chord utils, ChordPro parsing, songs and i18n', () => {
    expect(config.mutate).toEqual(
      expect.arrayContaining([
        'lib/chordUtils.ts',
        'lib/chordProParsing.ts',
        'lib/songs/**/*.ts',
        'lib/i18n/**/*.ts',
      ]),
    );
    expect(config.mutate?.every((glob) => glob.startsWith('lib/') || glob.startsWith('!lib/'))).toBe(
      true,
    );
  });

  it('leaves out only the files that wrap I/O: queries.ts also maps, de-duplicates and pages', () => {
    const excluded = config.mutate?.filter((glob) => glob.startsWith('!'));

    expect(excluded).toEqual(['!lib/songs/serverQueries.ts', '!lib/songs/fetchSong.ts', '!lib/i18n/server.ts']);
  });

  it('writes an HTML and a JSON report under reports/mutation/', () => {
    expect(config.reporters).toEqual(expect.arrayContaining(['clear-text', 'html', 'json']));
    expect(config.htmlReporter?.fileName).toBe('reports/mutation/mutation.html');
    expect(config.jsonReporter?.fileName).toBe('reports/mutation/mutation.json');
  });

  it('keeps Stryker\'s temporary sandbox out of git and lint', () => {
    const gitignore = readRepoFile('.gitignore').split('\n');
    const ignored = eslintConfig.flatMap((entry) => entry.ignores ?? []);

    expect(config.tempDirName).toBe('.stryker-tmp');
    expect(gitignore).toContain('/.stryker-tmp/');
    expect(ignored).toContain('.stryker-tmp/**');
  });

  it('keeps the sandbox and the reports out of the Docker build context', () => {
    expect(readRepoFile('.dockerignore').split('\n')).toEqual(expect.arrayContaining(['.stryker-tmp', 'reports']));
  });

  it('keeps the generated report out of the lint warning ratchet and out of git', () => {
    expect(eslintConfig.flatMap((entry) => entry.ignores ?? [])).toContain('reports/**');
    expect(readRepoFile('.gitignore').split('\n')).toContain('/reports/');
  });
});

describe('Story 9.1.12 (#694): nightly mutation workflow', () => {
  const exists = workflowExists('mutation.yml');
  const wf = exists ? loadWorkflow('mutation.yml') : undefined;
  const job = wf?.jobs.mutation;
  const steps = job?.steps ?? [];

  it('exists', () => {
    expect(exists).toBe(true);
  });

  it('runs on a nightly schedule and by hand, never per push or pull request', () => {
    const events = Object.keys(wf?.on ?? {}).sort();

    expect(events).toEqual(['schedule', 'workflow_dispatch']);
    const schedule = (wf?.on.schedule ?? []) as Array<{ cron?: string }>;
    expect(schedule).toHaveLength(1);
    expect(schedule[0].cron).toMatch(/^\d+ \d+ \* \* \*$/);
  });

  it('is not a required status check and not a job of ci.yml', () => {
    for (const ruleset of ['develop', 'main']) {
      expect(readRepoFile(`.github/rulesets/${ruleset}.json`)).not.toMatch(/mutation/i);
    }
    expect(Object.keys(loadWorkflow('ci.yml').jobs)).not.toContain('mutation');
    expect(runsCommand(loadWorkflow('ci.yml'), 'test:mutation')).toBe(false);
  });

  it('has read-only permissions, a timeout, no secrets, no environment and no deploy', () => {
    expect(wf?.permissions).toEqual({ contents: 'read' });
    expect(job?.permissions).toBeUndefined();
    expect(typeof (job as { 'timeout-minutes'?: unknown })?.['timeout-minutes']).toBe('number');
    expect(job?.environment).toBeUndefined();
    expect(wf?.raw).not.toMatch(/secrets\./);
    expect(wf?.raw).not.toMatch(/\b(ssh|scp|rsync|docker (push|login))\b/);
  });

  it('pins every action to a full commit SHA', () => {
    const refs = wf ? actionRefs(wf) : [];

    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) expect(isPinnedToSha(ref), ref).toBe(true);
  });

  it('installs with npm ci and runs npm run test:mutation once', () => {
    const runs = steps.map((step) => step.run ?? '').filter(Boolean);

    expect(runs[0]).toBe('npm ci');
    expect(runs.filter((run) => run.includes('test:mutation'))).toEqual(['npm run test:mutation']);
  });

  it('uploads reports/mutation/ always, pinned to a SHA, kept 14 days', () => {
    const upload = steps.find((step) => step.with?.path === 'reports/mutation/');

    expect(upload === undefined, 'job must upload reports/mutation/').toBe(false);
    expect(upload?.uses).toMatch(/^actions\/upload-artifact@[0-9a-f]{40}$/);
    expect(upload?.if).toBe('always()');
    expect(upload?.with?.name).toBe('mutation-report');
    expect(upload?.with?.['retention-days']).toBe(14);
  });
});

/**
 * Mutation-score ratchet (Story 9.1.12, #694). Baseline measured on Dec 6, 2026 over
 * the scope of stryker.config.json: 80.99% (2,915 of 3,599 mutants killed or timed out;
 * 551 survived, 133 not covered), the sum of a full run and a later run of songs/queries.ts.
 * A full run of the whole scope the same day measured 81.20% with more timeouts, so the
 * lower value stays. `thresholds.break` sits just below it. It may only go up, after a full run that measured
 * more: raise `break` (and `low`, never under it) in stryker.config.json and BASELINE and
 * BREAK_FLOOR here together. Never lower one to make a nightly run pass.
 */
const BASELINE = 80.99;
const BREAK_FLOOR = 80;

describe('Story 9.1.12 (#694): mutation-score ratchet', () => {
  const config = repoFileExists('stryker.config.json')
    ? readRepoJson<StrykerConfig>('stryker.config.json')
    : {};
  const thresholds = config.thresholds;

  it(`fails the run below a score of ${BREAK_FLOOR} or higher, just under the baseline of ${BASELINE}`, () => {
    expect(thresholds?.break).toBeGreaterThanOrEqual(BREAK_FLOOR);
    expect(thresholds?.break).toBeLessThan(BASELINE);
  });

  it('keeps the break value at or under the low mark, and low under high', () => {
    expect(thresholds?.low).toBeGreaterThanOrEqual(thresholds?.break ?? Infinity);
    expect(thresholds?.high).toBeGreaterThan(thresholds?.low ?? Infinity);
  });
});
