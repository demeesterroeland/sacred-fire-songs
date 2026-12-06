import { describe, expect, it } from 'vitest';
import vitestConfig from '../../../../vitest.config';
import { loadWorkflow, readRepoJson } from '../../../support/workflowContract';

/**
 * Coverage ratchet (Story 9.1.14, #696). The floors are the numbers measured
 * when the ratchet was last raised, rounded down. They may only go up: when
 * coverage improves, raise the threshold in vitest.config.ts and the floor here
 * together. Never lower either to make a pull request pass.
 */
const FLOORS = { lines: 80, statements: 78, functions: 82, branches: 75 };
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

  it('runs the unit tests once, with coverage', () => {
    const testRuns = steps
      .map((step) => step.run ?? '')
      .filter((run) => /\bnpm (run )?test\b|\bnpm run test:|\bvitest\b/.test(run));

    expect(testRuns).toEqual(['npm run test:coverage']);
  });

  it('uploads reports/coverage/ always, pinned to a SHA, kept 14 days', () => {
    const upload = steps.find((step) => step.with?.path === 'reports/coverage/');

    expect(upload, 'unit job must upload reports/coverage/').toBeDefined();
    expect(upload?.uses).toMatch(/^actions\/upload-artifact@[0-9a-f]{40}$/);
    expect(upload?.if).toBe('always()');
    expect(upload?.with?.name).toBe('coverage-report');
    expect(upload?.with?.['retention-days']).toBe(14);
  });
});
