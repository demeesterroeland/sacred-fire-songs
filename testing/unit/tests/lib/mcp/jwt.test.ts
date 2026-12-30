import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { mintPatSessionJwt, PAT_JWT_MAX_TTL_SECONDS } from '@/lib/mcp/jwt';

const SECRET = 'test-jwt-secret-with-at-least-32-characters';
const OWNER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';
const TOKEN_ID = '80999999-9999-4999-8999-999999990001';
const NOW = 1_800_000_000;

function decode(jwt: string) {
  const [header, payload, signature] = jwt.split('.');
  return {
    header: JSON.parse(Buffer.from(header, 'base64url').toString('utf8')),
    payload: JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')),
    signature,
    signed: `${header}.${payload}`,
  };
}

const mint = (overrides: Partial<Parameters<typeof mintPatSessionJwt>[0]> = {}) =>
  mintPatSessionJwt({
    ownerId: OWNER,
    tokenId: TOKEN_ID,
    scopes: ['songs:read'],
    secret: SECRET,
    nowSeconds: NOW,
    ...overrides,
  });

describe('mintPatSessionJwt (Story 8.1.3, #709)', () => {
  it('signs an HS256 JWT with the project JWT secret', () => {
    const jwt = decode(mint());
    expect(jwt.header).toEqual({ alg: 'HS256', typ: 'JWT' });
    expect(jwt.signature).toBe(createHmac('sha256', SECRET).update(jwt.signed).digest('base64url'));
  });

  it('acts as the owner with role authenticated and carries the sfs_pat claim', () => {
    const { payload } = decode(mint({ scopes: ['songs:read', 'library:read'] }));
    expect(payload).toEqual({
      sub: OWNER,
      role: 'authenticated',
      aud: 'authenticated',
      iat: NOW,
      exp: NOW + PAT_JWT_MAX_TTL_SECONDS,
      is_anonymous: false,
      sfs_pat: { id: TOKEN_ID, scopes: ['songs:read', 'library:read'] },
    });
  });

  it('lives at most five minutes', () => {
    expect(PAT_JWT_MAX_TTL_SECONDS).toBeLessThanOrEqual(300);
    expect(decode(mint({ ttlSeconds: 60 })).payload.exp).toBe(NOW + 60);
    expect(() => mint({ ttlSeconds: 301 })).toThrow(/at most 300 seconds/);
    expect(() => mint({ ttlSeconds: 0 })).toThrow(/at most 300 seconds/);
  });

  it('refuses a missing or short secret', () => {
    expect(() => mint({ secret: '' })).toThrow(/JWT secret/);
    expect(() => mint({ secret: 'too-short' })).toThrow(/JWT secret/);
  });
});
