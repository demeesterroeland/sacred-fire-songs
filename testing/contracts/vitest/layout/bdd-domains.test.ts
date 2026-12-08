import { execFileSync } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { namesARound } from '../../../support/roundNames';

const REPO_ROOT = resolve(__dirname, '../../../..');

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

describe('Chore 10.1.9 (#729): BDD capability layout', () => {
  it('stores every feature in a capability domain folder', () => {
    const featureFiles = trackedFiles().filter((file) => file.endsWith('.feature'));
    const invalid = featureFiles.filter(
      (file) =>
        !/^testing\/bdd\/features\/[^/]+\/[^/]+\.feature$/.test(file),
    );

    expect(invalid).toEqual([]);
  });

  it('stores every step definition in a capability domain folder', () => {
    const stepFiles = trackedFiles().filter((file) => file.endsWith('.steps.ts'));
    const invalid = stepFiles.filter(
      (file) =>
        !/^testing\/bdd\/steps\/[^/]+\/[^/]+\.steps\.ts$/.test(file),
    );

    expect(invalid).toEqual([]);
  });

  it('uses capability names without release or review-round filenames', () => {
    const bddFiles = trackedFiles().filter(
      (file) =>
        file.startsWith('testing/bdd/features/') ||
        file.startsWith('testing/bdd/steps/'),
    );
    const invalid = bddFiles.filter((file) => namesARound(basename(file)));

    expect(invalid).toEqual([]);
  });
});

describe('Chore 10.1.19 (#903): what counts as a release or review-round name', () => {
  it.each([
    'validation-1.feature',
    'validation-round-one.feature',
    'validation-round-two.steps.ts',
    'round-two-layout.spec.ts',
    'validationRound3Review.test.tsx',
    'validationRound4.test.ts',
    'ux-v2-header.spec.ts',
    'review-2.feature',
    'headerRepro.test.ts',
  ])('refuses %s', (name) => {
    expect(namesARound(name)).toBe(true);
  });

  it.each([
    'suggest-song-link.feature',
    'roundSongCount.test.ts',
    'suggestionReview.test.ts',
    'form-validation.spec.ts',
    'a11y-audit.feature',
    'reproducibleBuild.test.ts',
    'playlistOneTimeLink.test.ts',
  ])('accepts %s', (name) => {
    expect(namesARound(name)).toBe(false);
  });
});
