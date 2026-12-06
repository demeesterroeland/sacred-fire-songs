import { execFileSync } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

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
    const invalid = bddFiles.filter((file) => {
      const name = basename(file);
      return /(?:ux-v\d|validation-\d|review-\d)/.test(name);
    });

    expect(invalid).toEqual([]);
  });
});
