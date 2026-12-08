import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '../../../..');

function read(relPath: string): string {
  return readFileSync(resolve(ROOT, relPath), 'utf8');
}

function trackedFiles(): string[] {
  return execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' })
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

describe('Chore 10.1.10 (#730): unified test reports', () => {
  it('gitignores reports and removes obsolete report ignore entries', () => {
    const gitignore = read('.gitignore');

    expect(gitignore).toMatch(/^\/?reports\/$/m);

    for (const obsolete of [
      '/coverage',
      '/test-results',
      '/playwright-report',
      'testing/*/output/',
      'testing/**/output/',
      'e2e/performance-results/',
    ]) {
      expect(gitignore, `.gitignore still ignores obsolete path ${obsolete}`).not
        .toContain(obsolete);
    }
  });

  it('keeps reports out of tracked files', () => {
    expect(trackedFiles().filter((file) => file === 'reports' || file.startsWith('reports/')))
      .toEqual([]);
  });

  it('directs Playwright output into the unified reports folder', () => {
    const config = read('playwright.config.ts');

    expect(config).toContain("outputDir: 'reports/playwright/artifacts'");
    expect(config).toContain("outputFolder: 'reports/playwright/html'");
  });

  it('writes the browser performance results into the unified reports folder', () => {
    const spec = read('testing/e2e/tests/performance/performance.spec.ts');

    expect(spec.match(/const resultsDir = '([^']+)'/)?.[1]).toBe('reports/performance/browser');
  });

  it('directs Cucumber formatters into reports/cucumber', () => {
    const cucumber = JSON.parse(read('cucumber.json')) as {
      default?: { format?: string[] };
    };

    expect(JSON.stringify(cucumber)).toContain('junit:reports/cucumber/');
    expect(JSON.stringify(cucumber)).toContain('html:reports/cucumber/');
    expect(cucumber.default?.format).toContain('summary');
  });

  it('directs Vitest JUnit and coverage reports into reports', () => {
    const config = read('vitest.config.ts');

    expect(config).toContain("'junit'");
    expect(config).toContain('reports/vitest/');
    expect(config).toContain("coverage.reportsDirectory");
    expect(config).toContain("'reports/coverage'");
  });

  it('uploads test reports in CI with always, 14-day retention, and SHA pins', () => {
    for (const workflow of ['.github/workflows/ci.yml', '.github/workflows/e2e.yml']) {
      const content = read(workflow);

      expect(content).toMatch(/actions\/upload-artifact@[0-9a-f]{40}/);
      expect(content).toMatch(/if:\s*(?:\$\{\{\s*)?(?:always\(\)|!cancelled\(\))/);
      expect(content).toContain('retention-days: 14');
      expect(content).toMatch(/path:\s*(?:reports\/|["']?reports\/)/);
    }
  });
});
