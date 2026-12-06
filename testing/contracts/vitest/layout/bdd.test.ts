// Chore 10.1.6 (#726): keep executable Gherkin features in testing/bdd/features/
// and load them in cucumber.json via one shared glob.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = resolve(__dirname, '../../../..');
const EXPECTED_CUCUMBER_PATHS = ['testing/bdd/features/**/*.feature'];

interface CucumberProfileConfig {
  paths?: string[];
  tags?: string;
}

function trackedFiles(): string[] {
  return execFileSync('git', ['ls-files', '-z'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  })
    .split('\0')
    .map((line) => line.trim())
    .filter(Boolean);
}

describe('Chore 10.1.6 (#726): BDD feature layout & cucumber.json', () => {
  it('keeps zero .feature files under docs/', () => {
    const docsFeatures = trackedFiles().filter(
      (file) => file.startsWith('docs/') && file.endsWith('.feature'),
    );
    expect(docsFeatures).toEqual([]);
  });

  it('stores all tracked .feature files under testing/bdd/features/', () => {
    const featureFiles = trackedFiles().filter((file) => file.endsWith('.feature'));
    expect(featureFiles.length).toBeGreaterThan(0);

    const outsideBddFeatures = featureFiles.filter(
      (file) => !file.startsWith('testing/bdd/features/'),
    );
    expect(outsideBddFeatures).toEqual([]);
  });

  it('configures every cucumber.json profile with the shared features glob and distinct tags', () => {
    const config = JSON.parse(
      readFileSync(resolve(REPO_ROOT, 'cucumber.json'), 'utf8'),
    ) as Record<string, CucumberProfileConfig>;

    const entries = Object.entries(config);
    expect(entries.length).toBeGreaterThan(0);

    const tagsSeen = new Set<string>();
    for (const [profile, settings] of entries) {
      expect(
        settings.paths,
        `profile "${profile}" must use the shared glob`,
      ).toEqual(EXPECTED_CUCUMBER_PATHS);
      expect(
        typeof settings.tags === 'string' && settings.tags.trim().length > 0,
        `profile "${profile}" must define a non-empty tags filter`,
      ).toBe(true);
      expect(
        tagsSeen.has(settings.tags!),
        `profile "${profile}" duplicates tags "${settings.tags}"`,
      ).toBe(false);
      tagsSeen.add(settings.tags!);
    }
  });
});
