import { describe, expect, it } from 'vitest';
import * as database from '../../../../scripts/db/lib/localDatabase.mjs';

// #907: scripts and tests open their database connections through scripts/db/lib/localDatabase.mjs, which refuses a
// database that is not on this machine before a client exists that could connect. Nothing here connects anywhere.
const REMOTE = 'postgresql://postgres:top-secret@db.example.com:5432/postgres';
const LOCAL = 'postgresql://postgres:top-secret@127.0.0.1:5432/postgres';

function refusal(open: () => unknown): string {
  try {
    open();
  } catch (error) {
    return (error as Error).message;
  }
  return 'not refused';
}

describe('a pool for a database on this machine (#907)', () => {
  it('is not made for another host', () => {
    const message = refusal(() => database.localPool({ connectionString: REMOTE, max: 2 }));
    expect(message).toContain('Refusing to connect to this database: db.example.com is not local');
    expect(message).not.toContain('top-secret');
  });

  it('is made for this machine, with its options, and has no connection yet', async () => {
    const pool = database.localPool({ connectionString: LOCAL, max: 7 });
    expect(pool.options.max).toBe(7);
    expect(pool.totalCount).toBe(0);
    await pool.end();
  });
});

describe('a client for a database on this machine (#907)', () => {
  it.each([
    ['in the address', { connectionString: REMOTE }],
    ['in a parameter', { connectionString: `${LOCAL}?host=db.example.com` }],
    ['in an option', { host: 'db.example.com' }],
  ])('is not made for another host %s', (_where, config) => {
    const message = refusal(() => database.localClient(config));
    expect(message).toContain('Refusing to connect to this database: db.example.com is not local');
    expect(message).not.toContain('top-secret');
  });

  it('is made for this machine, with its options, and is not connected', () => {
    const client = database.localClient({ connectionString: LOCAL, connectionTimeoutMillis: 1500 });
    expect(client.host).toBe('127.0.0.1');
    expect(typeof client.connect).toBe('function');
  });
});
