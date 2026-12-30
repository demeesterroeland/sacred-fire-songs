import fs from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// #907: playwright.config.ts names the local database in DATABASE_URL when the Supabase URL is on this machine. It
// compares the host name: a name that only contains "localhost" is another machine.
const LOCAL = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

beforeEach(() => {
  // Without a .env.test of this folder, which would win over the settings of the test.
  vi.spyOn(fs, 'existsSync').mockReturnValue(false);
  vi.stubEnv('DATABASE_URL', undefined);
  vi.resetModules();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

async function databaseUrlFor(supabaseUrl: string): Promise<string | undefined> {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', supabaseUrl);
  await import('../../../../playwright.config');
  return process.env.DATABASE_URL;
}

describe('the database that the Playwright config derives (#907)', () => {
  it.each(['http://127.0.0.1:54321', 'http://localhost:54321', 'http://[::1]:54321'])(
    'is the local one for %s',
    async (url) => {
      expect(await databaseUrlFor(url)).toBe(LOCAL);
    },
  );

  it.each([
    'https://localhost.example.com',
    'https://127.0.0.1.example.com',
    'https://example.com/localhost',
    '',
  ])('is none for "%s"', async (url) => {
    expect(await databaseUrlFor(url)).toBeUndefined();
  });
});
