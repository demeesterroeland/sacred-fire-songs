import { defineConfig } from 'vitest/config';
import path from 'path';

// CI runs the contract tests in the `pipeline` job and sets this in the `unit`
// job (#935). They must not count as coverage: they check the repository, and a
// test of lib/ or app/actions/ belongs in testing/unit/tests/. As of today they
// cover no line of either, so the percentages are the same without them.
// It names the one project to leave out: a new project is never dropped by it.
const skipContracts = process.env.VITEST_SKIP_CONTRACTS === '1';
// A variable left over in a shell would drop them from `npm test` unnoticed.
if (skipContracts) console.warn('VITEST_SKIP_CONTRACTS=1: the contract tests are skipped in this run.');

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
  test: {
    reporters: process.env.CI
      ? ['default', ['junit', { outputFile: 'reports/vitest/junit.xml' }]]
      : ['default'],
    // coverage.reportsDirectory keeps generated coverage evidence under reports/.
    // Measured with `npm run test:coverage` (Story 9.1.14, #696).
    coverage: {
      provider: 'v8',
      include: ['lib/**/*.{ts,tsx}', 'app/actions/**/*.{ts,tsx}'],
      reporter: ['text-summary', 'json-summary', 'html'],
      reportsDirectory: 'reports/coverage',
      reportOnFailure: true,
      // Ratchet: the measured percentages rounded down. They may only go up;
      // raise them together with the floors in
      // testing/contracts/vitest/ci/coverage.test.ts.
      thresholds: {
        lines: 80,
        statements: 78,
        functions: 82,
        branches: 76,
        'lib/**': { lines: 83 },
      },
    },
    // Unit and contract projects (Epic 10.1, Chore 10.1.2). Playwright specs live
    // in testing/e2e/ and run with `npm run test:e2e`, never with Vitest.
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['testing/unit/tests/**/*.test.{ts,tsx,mjs}'],
        },
      },
      {
        extends: true,
        test: {
          name: 'contracts',
          include: ['testing/contracts/vitest/**/*.test.{ts,tsx,mjs}'],
        },
      },
    ].filter((project) => !(skipContracts && project.test.name === 'contracts')),
  },
});
