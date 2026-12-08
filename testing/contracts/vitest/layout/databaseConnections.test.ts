// #907: every script and test that opens a database does so through scripts/db/lib/localDatabase.mjs, which refuses a
// database that is not on this machine. No other file in scripts/ or testing/ may load the pg driver.
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { usesPgDriver } from '../../../support/pgDriver';

const ROOT = resolve(__dirname, '../../../..');

/** Files that may load the driver, each with its reason. An entry that no longer loads it fails. */
const ALLOWED: Record<string, string> = {
  'scripts/db/lib/localDatabase.mjs': 'the shared helper: it checks the address and then makes the client or pool',
};

const CODE = /\.[cm]?[jt]sx?$/;

const filesWithDriver = execFileSync('git', ['ls-files', '--', 'scripts', 'testing'], { cwd: ROOT, encoding: 'utf8' })
  .split('\n')
  .filter((file) => CODE.test(file) && lstatSync(resolve(ROOT, file), { throwIfNoEntry: false })?.isFile())
  .filter((file) => usesPgDriver(readFileSync(resolve(ROOT, file), 'utf8'), file));

describe('the check for a file that loads the pg driver (#907)', () => {
  it.each([
    `import pg from 'pg';\nnew pg.Client();`,
    `import { Client } from 'pg';\nnew Client();`,
    `import { Pool as Connections } from "pg";\nnew Connections();`,
    `import * as postgres from 'pg';`,
    `import pg, { type PoolClient } from 'pg';`,
    `import Pool from 'pg-pool';`,
    `const { Client } = require('pg');`,
    `const client = new (require('pg').Client)();`,
    `const pg = createRequire(import.meta.url)('x'); const { Pool } = nodeRequire('pg');`,
    `async function open() { const { default: pg } = await import('pg'); }`,
    `export { Client } from 'pg';`,
    `import pg = require('pg');`,
  ])('catches: %s', (source) => {
    expect(usesPgDriver(source, 'example.ts')).toBe(true);
  });

  it.each([
    `import type pg from 'pg';`,
    `import type { QueryResultRow } from 'pg';`,
    `import { type Client, type PoolClient } from 'pg';`,
    `export type { Client } from 'pg';`,
    `let db: import('pg').Client;`,
    `// const client = new pg.Client();\n/* require('pg') */`,
    `const advice = "import pg from 'pg'; new pg.Pool()";`,
    `import { localClient } from '../scripts/db/lib/localDatabase.mjs';\nlocalClient({});`,
    `import { Client } from 'another-library';\nnew Client();`,
  ])('leaves alone: %s', (source) => {
    expect(usesPgDriver(source, 'example.ts')).toBe(false);
  });
});

describe('database connections in scripts/ and testing/ (#907)', () => {
  it('are made by the shared helper only: use localClient or localPool in these files', () => {
    expect(filesWithDriver.filter((file) => !(file in ALLOWED))).toEqual([]);
  });

  it.each(Object.keys(ALLOWED))('still need the exception for %s', (file) => {
    expect(filesWithDriver).toContain(file);
  });
});
