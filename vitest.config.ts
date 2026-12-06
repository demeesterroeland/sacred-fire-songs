import { defineConfig } from 'vitest/config';
import path from 'path';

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
    coverage: {
      reportsDirectory: 'reports/coverage',
    },
    // Unit and contract projects (Epic 10.1, Chore 10.1.2). Playwright specs live
    // in e2e/ and run with `npm run test:e2e`, never with Vitest.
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
    ],
  },
});
