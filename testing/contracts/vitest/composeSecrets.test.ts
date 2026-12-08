import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { literalJwtSecrets, serviceEnvironment } from '../../support/composeSecrets';

/**
 * Story 8.1.3 (#709) review: the app signs personal access token sessions with SUPABASE_JWT_SECRET.
 * A hard-coded fallback (such as the public Supabase demo secret) would let anyone who knows it mint
 * valid sessions for any user. Unset must stay unset, so the token bridge answers 503.
 */
const compose = readFileSync(join(process.cwd(), 'docker-compose.yml'), 'utf8');
const envExample = readFileSync(join(process.cwd(), '.env.example'), 'utf8');

const REAL_ENTRY = '- SUPABASE_JWT_SECRET=${SUPABASE_JWT_SECRET:-${JWT_SECRET:-}}';
/** docker-compose.yml with another value for the app's SUPABASE_JWT_SECRET. */
const composeWith = (value: string) => compose.replace(REAL_ENTRY, () => `- "SUPABASE_JWT_SECRET=${value}"`);

describe('docker-compose.yml app secrets (#709)', () => {
  it('passes SUPABASE_JWT_SECRET to the app', () => {
    expect(serviceEnvironment(compose, 'app').map(([name]) => name)).toContain('SUPABASE_JWT_SECRET');
    expect(compose).toContain(REAL_ENTRY);
  });

  it('gives storage the required JWT secret: storage-api does not start without it (#822)', () => {
    const storage = Object.fromEntries(serviceEnvironment(compose, 'storage'));
    expect(storage.AUTH_JWT_SECRET).toMatch(/^\$\{JWT_SECRET:\?[^}]+\}$/);
  });

  it('never hard-codes a JWT secret value for the app', () => {
    expect(literalJwtSecrets(compose)).toEqual([]);
  });

  it.each([
    'super-secret-jwt-token-with-at-least-32-characters-long',
    '${JWT_SECRET:-super-secret}',
    '${JWT_SECRET-super-secret}',
    '${SUPABASE_JWT_SECRET:-${JWT_SECRET:-super-secret}}',
    '${JWT_SECRET:+super-secret}',
    '${JWT_SECRET}super-secret',
    'super-secret${JWT_SECRET}',
    '${SUPABASE_JWT_SECRET:-${JWT_SECRET}super-secret}',
  ])('the contract rejects the literal in %s (#808)', (value) => {
    expect(literalJwtSecrets(composeWith(value))).toEqual([`app: SUPABASE_JWT_SECRET=${value}`]);
  });

  it('the contract rejects a literal in map notation (#808)', () => {
    const map = 'services:\n  app:\n    environment:\n      SUPABASE_JWT_SECRET: super-secret\n';
    expect(literalJwtSecrets(map)).toEqual(['app: SUPABASE_JWT_SECRET=super-secret']);
  });

  it.each(['${JWT_SECRET}', '$JWT_SECRET', '${JWT_SECRET:-}', '${JWT_SECRET:?set JWT_SECRET}', '${A:-${B-${C}}}'])(
    'the contract accepts the reference %s (#808)',
    (value) => {
      expect(literalJwtSecrets(composeWith(value))).toEqual([]);
    }
  );

  it.each([
    ['environment (map)', '    environment:\n      PGRST_JWT_SECRET: super-secret\n', 'rest: PGRST_JWT_SECRET=super-secret'],
    ['environment (list)', '    environment:\n      - API_JWT_SECRET=super-secret\n', 'rest: API_JWT_SECRET=super-secret'],
    ['a name that only contains JWT_SECRET', '    environment:\n      JWT_SECRET_OLD: super-secret\n', 'rest: JWT_SECRET_OLD=super-secret'],
    ['build.args (map)', '    build:\n      context: .\n      args:\n        JWT_SECRET: super-secret\n', 'rest build.args: JWT_SECRET=super-secret'],
    ['build.args (list)', '    build:\n      args:\n        - JWT_SECRET=${JWT_SECRET:-super-secret}\n', 'rest build.args: JWT_SECRET=${JWT_SECRET:-super-secret}'],
  ])('the contract finds a literal of any service in %s (#822)', (_place, definition, finding) => {
    expect(literalJwtSecrets(`services:\n  app:\n    build: .\n  rest:\n${definition}`)).toEqual([finding]);
  });

  it.each([
    ['environment (list)', '    environment:\n      - SUPABASE_JWT_SECRET\n'],
    ['environment (map)', '    environment:\n      SUPABASE_JWT_SECRET:\n'],
    ['build.args (list)', '    build:\n      args:\n        - SUPABASE_JWT_SECRET\n'],
    ['build.args (map)', '    build:\n      args:\n        SUPABASE_JWT_SECRET:\n'],
  ])('the contract accepts a pass-through entry in %s (#822)', (_place, definition) => {
    expect(literalJwtSecrets(`services:\n  app:\n${definition}`)).toEqual([]);
  });

  it.each([
    ['db', 'JWT_SECRET'],
    ['auth', 'GOTRUE_JWT_SECRET'],
    ['rest', 'PGRST_JWT_SECRET'],
    ['realtime', 'API_JWT_SECRET'],
    ['realtime', 'METRICS_JWT_SECRET'],
    ['studio', 'AUTH_JWT_SECRET'],
  ])('the stack stops without JWT_SECRET: %s %s (#822)', (service, name) => {
    expect(Object.fromEntries(serviceEnvironment(compose, service))[name]).toBe(
      '${JWT_SECRET:?set JWT_SECRET to your own random secret, see .env.example}'
    );
  });

  it('.env.example does not set SUPABASE_JWT_SECRET, so it can never override a rotated JWT_SECRET', () => {
    expect(envExample).not.toMatch(/^\s*SUPABASE_JWT_SECRET\s*=/m);
    expect(envExample).toMatch(/^#\s*SUPABASE_JWT_SECRET=/m);
  });

  it('.env.example sets no JWT_SECRET, so copying it never enables tokens with the public demo secret (#808)', () => {
    expect(envExample).not.toMatch(/^\s*JWT_SECRET\s*=/m);
    expect(envExample).toMatch(/^#\s*JWT_SECRET=\s*$/m);
    expect(envExample).not.toContain('super-secret-jwt-token');
  });
});
