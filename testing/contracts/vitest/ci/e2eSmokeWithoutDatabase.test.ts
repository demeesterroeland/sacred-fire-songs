import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadWorkflow, readRepoFile, repoFileExists, type WorkflowStep } from '../../../support/workflowContract';

// #898: the `@smoke` tests also run against a deployed site, where the runner reaches the website and not the database.
// That run uses the desktop project. So the pull request job runs the desktop smoke tests without a database.

const prSteps = (): WorkflowStep[] => loadWorkflow('e2e.yml').jobs['e2e-smoke']?.steps ?? [];
const smokeRuns = () => prSteps().filter((step) => step.run?.includes('npx playwright test --grep @smoke'));
const projectsOf = (step: WorkflowStep | undefined) =>
  [...(step?.run ?? '').matchAll(/--project=([\w-]+)/g)].map((match) => match[1]).sort();
const runOf = (kind: 'desktop' | 'mobile') =>
  smokeRuns().find((step) => projectsOf(step).some((project) => project.includes(kind)));

/** The test projects of playwright.config.ts, without the sign-in `setup` they depend on. */
const configProjects = () =>
  [...readRepoFile('playwright.config.ts').matchAll(/^\s*name: '([\w-]+)'/gm)]
    .map((match) => match[1])
    .filter((name) => name !== 'setup')
    .sort();

describe('the desktop @smoke tests run without a database in the pull request job (#898)', () => {
  it('runs every project of the configuration, desktop and mobile apart', () => {
    expect(configProjects()).toContain('chromium-desktop-headless');
    expect(projectsOf(runOf('desktop'))).toEqual(configProjects().filter((name) => name.includes('desktop')));
    expect(projectsOf(runOf('mobile'))).toEqual(configProjects().filter((name) => name.includes('mobile')));
    expect(smokeRuns()).toHaveLength(2);
  });

  it('points the desktop run at a closed port instead of the database', () => {
    expect(runOf('desktop')?.env?.DATABASE_URL).toBe('postgresql://postgres:postgres@127.0.0.1:1/postgres');
  });

  it('leaves the mobile run its database: the phone-only audit seeds its rows there', () => {
    expect(runOf('mobile'), 'mobile smoke run').toHaveProperty('run');
    expect(runOf('mobile')?.env?.DATABASE_URL).toBeUndefined();
  });

  it('seeds the data in a step of its own, so neither run needs the Playwright database setup', () => {
    const steps = prSteps();
    const seed = steps.findIndex((step) => step.run === 'node scripts/db/setup-test-db.mjs');
    expect(seed, 'seed step').toBeGreaterThan(-1);
    expect(seed).toBeLessThan(steps.findIndex((step) => step.run?.includes('npx playwright test')));
    expect(smokeRuns().map((step) => step.env?.E2E_REUSE_DB)).toEqual(['1', '1']);
  });
});

describe('both smoke runs count (#898)', () => {
  it('runs the mobile tests also when the desktop tests failed, once the data is seeded', () => {
    const seed = prSteps().find((step) => step.run === 'node scripts/db/setup-test-db.mjs');
    expect(seed?.id).toBe('seed');
    // #934: plus the classifier guard of the gated e2e job.
    expect(runOf('mobile')?.if).toBe("${{ !cancelled() && steps.seed.outcome == 'success' && steps.scope.outputs.heavy != 'false' }}");
  });

  it('fails the job when either run fails', () => {
    // The exact commands: nothing that drops tests (--grep-invert) or hides the exit code (|| true, ; true).
    expect(smokeRuns().map((step) => step.run)).toEqual([
      'npx playwright test --grep @smoke --project=chromium-desktop-headless --project=chromium-desktop-headed',
      'npx playwright test --grep @smoke --project=mobile-chrome-headless --project=mobile-chrome-headed',
    ]);
    expect(runOf('desktop')?.if, 'the desktop run has no condition but the classifier guard (#934)').toBe("steps.scope.outputs.heavy != 'false'");
    for (const step of smokeRuns()) expect(step['continue-on-error'], step.name).toBeUndefined();
  });
});

describe('the uploaded report holds both smoke runs (#898)', () => {
  it('writes each run to a folder of its own inside the uploaded one', () => {
    const upload = prSteps().find((step) => step.uses?.startsWith('actions/upload-artifact@'));
    const folders = smokeRuns().map((step) => String(step.env?.PLAYWRIGHT_HTML_OUTPUT_DIR));

    expect(upload?.with?.path).toBe('reports/playwright/html/');
    expect(upload?.if).toBe("${{ !cancelled() && steps.scope.outputs.heavy != 'false' }}");
    expect(folders).toEqual(['reports/playwright/html/desktop', 'reports/playwright/html/mobile']);
  });
});

const DATABASE_CODE = /^(pg|@supabase\/supabase-js)$|\/fixtures\/(database|parkedTakes|songList)$/;

/** Every module a file imports, followed through its relative imports. */
function importsOf(file: string, seen = new Set<string>()): string[] {
  return [...readRepoFile(file).matchAll(/(?:from|import)\s*\(?\s*'([^'\n]+)'/g)].flatMap(([, specifier]) => {
    if (!specifier.startsWith('.')) return [specifier];
    const target = path.posix.join(path.posix.dirname(file), specifier);
    if (seen.has(target) || !repoFileExists(`${target}.ts`)) return [target];
    seen.add(target);
    return [target, ...importsOf(`${target}.ts`, seen)];
  });
}

const databaseCodeIn = (file: string) => importsOf(file).filter((module) => DATABASE_CODE.test(module));

// A journey, the spec that holds its browser-only smoke test and words from that test's title.
const BROWSER_ONLY: [string, string, string][] = [
  ['recording a take, then playing, downloading and deleting it', 'testing/e2e/tests/recording/record-play-delete.spec.ts', 'records a take'],
  ['playback that goes on while the drawer is toggled', 'testing/e2e/tests/recording/record-play-delete.spec.ts', 'keeps playing while the drawer'],
  ['the song list of a guest', 'testing/e2e/tests/smoke/guest-song-list.spec.ts', 'guest sees the song library'],
];

describe('the journeys that a deployed site must pass need only the browser (#898)', () => {
  it('can see database code, also behind a fixture', () => {
    expect(databaseCodeIn('testing/e2e/tests/recording/recording.spec.ts')).toEqual(
      expect.arrayContaining(['testing/e2e/fixtures/database', 'testing/e2e/fixtures/parkedTakes', 'pg']),
    );
  });

  it.each(BROWSER_ONLY)('%s is a @smoke test in a spec without database code', (_journey, spec, title) => {
    expect(repoFileExists(spec), `${spec} must exist`).toBe(true);
    expect(readRepoFile(spec)).toMatch(new RegExp(`test\\('[^'\\n]*${title}[^'\\n]*@smoke'`));
    expect(databaseCodeIn(spec)).toEqual([]);
  });
});
