import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import eslintConfig from '../../../../eslint.config.mjs';
import vitestConfig from '../../../../vitest.config';
import { loadWorkflow, readRepoJson } from '../../../support/workflowContract';

/**
 * Coverage ratchet (Story 9.1.14, #696). The floors are the numbers measured
 * when the ratchet was last raised, rounded down. They may only go up: when
 * coverage improves, raise the threshold in vitest.config.ts and the floor here
 * together. Never lower either to make a pull request pass.
 */
const FLOORS = { lines: 80, statements: 78, functions: 82, branches: 76 };
const LIB_LINES_FLOOR = 83;

type Thresholds = Partial<typeof FLOORS> & { 'lib/**'?: { lines?: number } };

const coverage = (vitestConfig as { test?: { coverage?: Record<string, unknown> } }).test
  ?.coverage;
const thresholds = (coverage?.thresholds ?? {}) as Thresholds;

describe('Story 9.1.14 (#696): unit-test coverage ratchet', () => {
  it('measures lib and the app server actions with the v8 provider', () => {
    expect(coverage?.provider).toBe('v8');
    expect(coverage?.include).toEqual(['lib/**/*.{ts,tsx}', 'app/actions/**/*.{ts,tsx}']);
    expect(coverage?.reportsDirectory).toBe('reports/coverage');
  });

  it('writes console, summary and browsable reports, also when a test fails', () => {
    expect(coverage?.reporter).toEqual(['text-summary', 'json-summary', 'html']);
    expect(coverage?.reportOnFailure).toBe(true);
  });

  it.each(Object.entries(FLOORS))('keeps the %s threshold at its floor (%i) or higher', (metric, floor) => {
    expect(thresholds[metric as keyof typeof FLOORS]).toBeGreaterThanOrEqual(floor);
  });

  it(`keeps line coverage of lib/ at ${LIB_LINES_FLOOR}% or higher on its own`, () => {
    expect(thresholds['lib/**']?.lines).toBeGreaterThanOrEqual(LIB_LINES_FLOOR);
  });

  it('keeps the generated report out of the lint warning ratchet', () => {
    const ignored = eslintConfig.flatMap((entry) => entry.ignores ?? []);

    expect(ignored).toContain('reports/**');
  });

  it('pins @vitest/coverage-v8 to the installed vitest version', () => {
    const pkg = readRepoJson<{
      devDependencies: Record<string, string>;
      scripts: Record<string, string>;
    }>('package.json');
    const lock = readRepoJson<{ packages: Record<string, { version: string }> }>(
      'package-lock.json',
    );

    expect(pkg.devDependencies['@vitest/coverage-v8']).toBe(
      lock.packages['node_modules/vitest'].version,
    );
    expect(pkg.scripts['test:coverage']).toBe('vitest run --coverage');
  });
});

describe('Story 9.1.14 (#696): coverage in the CI unit job', () => {
  const steps = loadWorkflow('ci.yml').jobs.unit?.steps ?? [];

  it('lets Dependabot bump vitest and its plugins in one pull request, majors too', () => {
    const raw = readFileSync(path.join(process.cwd(), '.github/dependabot.yml'), 'utf8');
    const groups = raw.slice(raw.indexOf('package-ecosystem: npm'));
    const vitestGroup = groups.match(/\n {6}(\S+):\n {8}patterns: \[([^\]]*)\]/g) ?? [];
    const match = vitestGroup.find((g) => g.includes('"vitest"') && g.includes('"@vitest/*"'));
    expect(match, 'a group with patterns ["vitest", "@vitest/*"]').toMatch(/patterns:/);
    expect(match).not.toMatch(/update-types/);
    // Dependabot puts a dependency in the first matching group, so this one goes first.
    expect(groups.indexOf(match!)).toBeLessThan(groups.indexOf('npm-minor-and-patch:'));
  });

  it('runs the unit tests once, with coverage', () => {
    const testRuns = steps
      .map((step) => step.run ?? '')
      .filter((run) => /\bnpm (run )?test\b|\bnpm run test:|\bvitest\b/.test(run));

    expect(testRuns).toEqual(['npm run test:coverage']);
  });

  it('uploads reports/coverage/ always, pinned to a SHA, kept 14 days', () => {
    const upload = steps.find((step) => step.with?.path === 'reports/coverage/');

    expect(upload, 'unit job must upload reports/coverage/').toHaveProperty('uses');
    expect(upload?.uses).toMatch(/^actions\/upload-artifact@[0-9a-f]{40}$/);
    expect(upload?.if).toBe('always()');
    expect(upload?.with?.name).toBe('coverage-report');
    expect(upload?.with?.['retention-days']).toBe(14);
  });
});

describe('Story 9.1.14 (#696): coverage in the job summary', () => {
  const step = (loadWorkflow('ci.yml').jobs.unit?.steps ?? []).find(
    (candidate) => candidate.name === 'Summarize coverage',
  );

  /** Runs the step's own script, as the runner would, in a throw-away directory. */
  function summarize(report: unknown): string {
    const dir = mkdtempSync(path.join(tmpdir(), 'sfs-coverage-'));
    try {
      if (report) {
        mkdirSync(path.join(dir, 'reports/coverage'), { recursive: true });
        writeFileSync(path.join(dir, 'reports/coverage/coverage-summary.json'), JSON.stringify(report));
      }
      const summary = path.join(dir, 'summary.md');
      writeFileSync(summary, '');
      execFileSync('bash', ['-eo', 'pipefail', '-c', step?.run ?? 'exit 1'], {
        cwd: dir,
        env: { ...process.env, GITHUB_STEP_SUMMARY: summary },
      });
      return readFileSync(summary, 'utf8');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  const metric = (covered: number, total: number, pct: number) => ({ covered, total, pct });

  it('also runs when the tests or the thresholds failed', () => {
    expect(step?.if).toBe('always()');
  });

  it('writes one row per metric with percentage and counts', () => {
    const summary = summarize({
      total: {
        lines: metric(8, 10, 80),
        statements: metric(3, 4, 75),
        functions: metric(1, 2, 50),
        branches: metric(2, 3, 66.66),
      },
    });

    expect(summary).toContain('### Unit-test coverage');
    expect(summary).toContain('| Lines | 80% | 8/10 |');
    expect(summary).toContain('| Statements | 75% | 3/4 |');
    expect(summary).toContain('| Functions | 50% | 1/2 |');
    expect(summary).toContain('| Branches | 66.66% | 2/3 |');
  });

  it('says so, without failing, when there is no coverage report', () => {
    expect(summarize(null)).toContain('No coverage report was written');
  });
});
