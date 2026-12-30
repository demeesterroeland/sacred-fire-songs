import { createHmac } from 'node:crypto';

/** A token session JWT lives at most five minutes (Story 8.1.3, #709). */
export const PAT_JWT_MAX_TTL_SECONDS = 300;

/** Supabase requires a JWT secret of at least 32 characters. */
export const MIN_JWT_SECRET_LENGTH = 32;

export type MintPatSessionJwtInput = {
  ownerId: string;
  tokenId: string;
  scopes: readonly string[];
  /** The project's JWT secret (server env `SUPABASE_JWT_SECRET`). */
  secret: string;
  nowSeconds?: number;
  ttlSeconds?: number;
};

const base64url = (value: unknown) => Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');

/**
 * Mints the JWT a personal access token request runs with: the token owner as `sub`, role
 * `authenticated` (so row-level security applies exactly as for the owner's browser session; the
 * app role is read from `profiles`, never from the token) and the claim `sfs_pat: { id, scopes }`
 * that sensitive database functions refuse (`fn_refuse_pat_session`). The JWT never leaves the
 * server: it is only sent from the app server to the Supabase API.
 */
export function mintPatSessionJwt(input: MintPatSessionJwtInput): string {
  const { ownerId, tokenId, scopes, secret } = input;
  const ttl = input.ttlSeconds ?? PAT_JWT_MAX_TTL_SECONDS;
  if (!Number.isInteger(ttl) || ttl < 1 || ttl > PAT_JWT_MAX_TTL_SECONDS) {
    throw new Error(`A token session JWT lives 1 to at most ${PAT_JWT_MAX_TTL_SECONDS} seconds.`);
  }
  if (!secret || secret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(`The JWT secret must have at least ${MIN_JWT_SECRET_LENGTH} characters.`);
  }

  const iat = input.nowSeconds ?? Math.floor(Date.now() / 1000);
  const header = base64url({ alg: 'HS256', typ: 'JWT' });
  const payload = base64url({
    sub: ownerId,
    role: 'authenticated',
    aud: 'authenticated',
    iat,
    exp: iat + ttl,
    is_anonymous: false,
    sfs_pat: { id: tokenId, scopes: [...scopes] },
  });
  const signature = createHmac('sha256', secret).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${signature}`;
}
