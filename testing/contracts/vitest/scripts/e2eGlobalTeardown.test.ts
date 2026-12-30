import { createServer, type AddressInfo, type Server } from 'node:net';
import { format } from 'node:util';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// #907: the clean-up after a browser run deletes rows, also when the run reused the database (E2E_REUSE_DB=1). For a
// database that is not on this machine it warns and does nothing.
//
// The address names a fake server that hangs up, so no real database is ever in reach. 0.0.0.0 reaches that server too,
// but is not an address that counts as local: it stands in for another machine.
let server: Server;
let port: number;
let connections: number;
let warnings: string[];

beforeEach(async () => {
  connections = 0;
  warnings = [];
  server = createServer((socket) => {
    connections += 1;
    socket.on('error', () => undefined);
    socket.destroy();
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  port = (server.address() as AddressInfo).port;
  vi.spyOn(console, 'warn').mockImplementation((...args) => void warnings.push(format(...args)));
  vi.stubEnv('E2E_REUSE_DB', '1');
  vi.resetModules();
});

afterEach(async () => {
  await new Promise((resolve) => server.close(resolve));
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

/** The clean-up reads DATABASE_URL when it is loaded, so each test loads it again. */
async function cleanUp(databaseUrl: string): Promise<void> {
  vi.stubEnv('DATABASE_URL', databaseUrl);
  const { default: globalTeardown } = await import('../../../e2e/global-teardown');
  await globalTeardown();
}

describe('the clean-up after a browser run only touches a local database (#907)', () => {
  it('connects to a database on this machine', async () => {
    await cleanUp(`postgresql://postgres:top-secret@127.0.0.1:${port}/postgres`);
    expect(connections).toBe(1);
  });

  it('skips another database with a warning that holds no password or address, and does not fail', async () => {
    await expect(cleanUp(`postgresql://postgres:top-secret@0.0.0.0:${port}/postgres`)).resolves.toBeUndefined();
    expect(connections, 'connections made').toBe(0);
    expect(warnings).toEqual([expect.stringContaining('skipping clean-up: Refusing to delete test rows: 0.0.0.0 is not local')]);
    expect(warnings[0]).not.toContain('top-secret');
    expect(warnings[0]).not.toContain('postgresql://');
  });

  it('skips an address that is not valid without repeating it', async () => {
    await expect(cleanUp('postgresql://postgres:top-secret@127.0.0.1:port/postgres')).resolves.toBeUndefined();
    expect(warnings).toEqual([expect.stringContaining('skipping clean-up: The database address is not valid.')]);
    expect(warnings[0]).not.toContain('top-secret');
  });
});
