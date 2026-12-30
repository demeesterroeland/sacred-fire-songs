import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// #907: the screenshot scripts in scripts/dev/ux also run in a checkout without node_modules, with PLAYWRIGHT_FROM naming
// a checkout that has them. They still open their database through the shared helper, which needs pg.
let folder: string;

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'borrowed-packages-'));
  for (const file of ['scripts/dev/ux/lib.mjs', 'scripts/db/lib/localDatabase.mjs']) {
    cpSync(file, path.join(folder, file), { recursive: true });
  }
});

afterEach(() => rmSync(folder, { recursive: true, force: true }));

/** Loads the copied library and asks it for a client. The song ids are given, so loading it opens no database. */
function clientHost(databaseUrl: string) {
  const library = pathToFileURL(path.join(folder, 'scripts/dev/ux/lib.mjs')).href;
  const code = `const { localClient } = await import(${JSON.stringify(library)});
    console.log(localClient({ connectionString: ${JSON.stringify(databaseUrl)} }).host);`;
  return spawnSync(process.execPath, ['--input-type=module', '-e', code], {
    cwd: folder,
    env: {
      PATH: process.env.PATH,
      PLAYWRIGHT_FROM: `${process.cwd()}/`,
      UX_SONG_MUSICIAN: '1',
      UX_SONG_MEMBER: '2',
      UX_SONG_ADMIN: '3',
    },
    encoding: 'utf8',
  });
}

describe('the screenshot scripts in a checkout without packages (#907)', () => {
  it('make a client for this machine with the shared helper', () => {
    const run = clientHost('postgresql://a:top-secret@localhost:1/x');
    expect(run.status, run.stderr).toBe(0);
    expect(run.stdout.trim()).toBe('localhost');
  });

  it('refuse another host', () => {
    const run = clientHost('postgresql://a:top-secret@db.example.com:1/x');
    expect(run.status).toBe(1);
    expect(run.stderr).toContain('Refusing to connect to this database: db.example.com is not local');
    expect(run.stderr).not.toContain('top-secret');
  });
});
