/** The id of the running build, for the cache of the offline shell (Story 4.3.5, #361). */
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readBuildId } from '@/lib/offline/buildId';

let root: string;
beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'build-id-'));
});
afterEach(() => rmSync(root, { recursive: true }));

describe('readBuildId', () => {
  it('reads the id that `next build` wrote', async () => {
    mkdirSync(path.join(root, '.next'));
    writeFileSync(path.join(root, '.next/BUILD_ID'), 'mHFq_1-x\n');
    expect(await readBuildId(root, 'production')).toBe('mHFq_1-x');
  });

  it('is null without a build, and in development, where an old build may lie around', async () => {
    expect(await readBuildId(root, 'production')).toBeNull();
    mkdirSync(path.join(root, '.next'));
    writeFileSync(path.join(root, '.next/BUILD_ID'), 'old');
    expect(await readBuildId(root, 'development')).toBeNull();
  });
});
