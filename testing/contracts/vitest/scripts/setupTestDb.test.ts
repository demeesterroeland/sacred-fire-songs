import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer, type AddressInfo, type Server } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { assertLocalDatabase, testDatabaseUrl } from '../../../../scripts/db/lib/localDatabase.mjs';

// #877: scripts/db/setup-test-db.mjs empties the database it connects to, so it only accepts one on this machine.
//
// These tests start the real script. They always pass DATABASE_URL with the port of a fake server that hangs up, and
// run in an empty folder, because the script lets `.env.test` of its folder win. So no real database is ever in reach.
const SCRIPT = path.resolve('scripts/db/setup-test-db.mjs');

let server: Server;
let port: number;
let connections: number;
let folder: string;

beforeEach(async () => {
  connections = 0;
  server = createServer((socket) => {
    connections += 1;
    socket.on('error', () => undefined);
    socket.destroy();
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  port = (server.address() as AddressInfo).port;
  folder = mkdtempSync(path.join(tmpdir(), 'setup-test-db-'));
});

afterEach(async () => {
  await new Promise((resolve) => server.close(resolve));
  rmSync(folder, { recursive: true, force: true });
});

function runSetup(databaseUrl: string): Promise<{ code: number | null; output: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [SCRIPT], { cwd: folder, env: { PATH: process.env.PATH, DATABASE_URL: databaseUrl } });
    let output = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (output += chunk));
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, output }));
  });
}

describe('the test database setup only wipes a local database (#877)', () => {
  it('connects to a database on this machine', async () => {
    await runSetup(`postgresql://postgres:top-secret@127.0.0.1:${port}/postgres`);
    expect(connections).toBe(1);
  });

  // 0.0.0.0 reaches the fake server, but is not an address the script accepts: it stands in for another machine.
  it.each([
    ['in the address', () => `postgresql://postgres:top-secret@0.0.0.0:${port}/postgres`],
    ['in a parameter', () => `postgresql://postgres:top-secret@127.0.0.1:${port}/postgres?host=0.0.0.0`],
  ])('stops before it connects to another host %s', async (_where, databaseUrl) => {
    const { code, output } = await runSetup(databaseUrl());
    expect(connections, 'connections made').toBe(0);
    expect(code).toBe(1);
    expect(output).toContain('Refusing to empty the database: 0.0.0.0 is not local');
    expect(output).not.toContain('top-secret');
  });
});

describe('the shared check for a local database (#877)', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('accepts the IPv6 address of this machine', () => {
    expect(() => assertLocalDatabase('postgresql://postgres:top-secret@[::1]:1/x')).not.toThrow();
  });

  it('refuses a host that only PGHOST names', () => {
    vi.stubEnv('PGHOST', 'db.example.org');
    expect(() => assertLocalDatabase('postgresql:///x')).toThrow('db.example.org is not local');
  });

  it('does not repeat an invalid address, which can hold a password', () => {
    expect(() => assertLocalDatabase('postgresql://postgres:top-secret@127.0.0.1:port/x')).toThrow(
      /^The database address is not valid\.$/,
    );
  });
});

// Without DATABASE_URL the script would end up at the local stack of whoever runs this test: check the choice only.
describe('the database that the settings name (#877)', () => {
  const LOCAL = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

  it.each([
    ['no settings', {}, LOCAL],
    ['a local Supabase URL', { NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321' }, LOCAL],
    ['DATABASE_URL, whatever the Supabase URL', { DATABASE_URL: 'postgresql://a:b@localhost:1/x', NEXT_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co' }, 'postgresql://a:b@localhost:1/x'],
  ])('%s', (_settings, env, expected) => {
    expect(testDatabaseUrl(env)).toBe(expected);
  });

  it.each([
    ['a hosted project', 'https://abc.supabase.co'],
    ['a machine in the local network', 'http://192.168.1.20:54321'],
    ['a name that only contains localhost', 'https://localhost.example.org'],
  ])('refuses the Supabase URL of %s without DATABASE_URL', (_kind, url) => {
    expect(() => testDatabaseUrl({ NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_DB_PASSWORD: 'top-secret' })).toThrow(
      /^NEXT_PUBLIC_SUPABASE_URL is not local/,
    );
  });
});
