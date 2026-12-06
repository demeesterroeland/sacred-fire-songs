import { describe, expect, it } from 'vitest';
import eslintConfig from '../../../../eslint.config.mjs';
import { readRepoFile, readRepoJson, repoFileExists } from '../../../support/workflowContract';

/**
 * Mutation testing with Stryker (Story 9.1.12, #694). Green tests only say that
 * the assertions pass; a mutation run says whether they could have failed.
 * It is a nightly, scoped run, never a per-PR check.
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
  vitest?: { configFile?: string };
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

    expect(match, 'a group with patterns ["@stryker-mutator/*"]').toBeDefined();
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

  it('keeps the generated report out of the lint warning ratchet and out of git', () => {
    expect(eslintConfig.flatMap((entry) => entry.ignores ?? [])).toContain('reports/**');
    expect(readRepoFile('.gitignore').split('\n')).toContain('/reports/');
  });
});
