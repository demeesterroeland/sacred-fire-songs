import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// #907: the screenshot scripts in scripts/dev/ux also run in a checkout without node_modules, with PLAYWRIGHT_FROM naming
// a folder that has them. They open their database through the shared helper, so the helper takes pg from there too.
let folder: string;

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'borrowed-packages-'));
  copyFileSync('scripts/db/lib/localDatabase.mjs', path.join(folder, 'localDatabase.mjs'));
});

afterEach(() => rmSync(folder, { recursive: true, force: true }));

describe('the shared database helper in a folder without packages (#907)', () => {
  it('takes pg from the folder that PLAYWRIGHT_FROM names', () => {
    const helper = pathToFileURL(path.join(folder, 'localDatabase.mjs')).href;
    const run = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `const { localClient } = await import(${JSON.stringify(helper)}); console.log(localClient({ connectionString: 'postgresql://a:b@localhost:1/x' }).host);`,
      ],
      { cwd: folder, env: { PATH: process.env.PATH, PLAYWRIGHT_FROM: `${process.cwd()}/` }, encoding: 'utf8' },
    );
    expect(run.status, run.stderr).toBe(0);
    expect(run.stdout.trim()).toBe('localhost');
  });
});
