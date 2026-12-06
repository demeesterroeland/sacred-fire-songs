import { createHash } from 'node:crypto';

/**
 * Personal access tokens on the wire (Story 8.1.3, #709). `fn_create_pat` issues
 * `sfs_pat_` + 48 characters of [A-Za-z0-9] and stores only the SHA-256 hex of the full string.
 */
export const PAT_PATTERN = /^sfs_pat_[A-Za-z0-9]{48}$/;

/**
 * `none`: no credential, the request is anonymous. `malformed`: a credential that is not a
 * personal access token (other scheme, other format); it is refused with 401, never read as
 * anonymous. `pat`: a well-formed token, still to be checked against the database.
 */
export type BearerCredential = { kind: 'none' } | { kind: 'malformed' } | { kind: 'pat'; token: string };

export function parseBearerToken(authorization: string | null | undefined): BearerCredential {
  const header = authorization?.trim();
  if (!header) return { kind: 'none' };

  const match = /^Bearer\s+(\S+)$/i.exec(header);
  if (!match || !PAT_PATTERN.test(match[1])) return { kind: 'malformed' };
  return { kind: 'pat', token: match[1] };
}

/** Lowercase hex SHA-256, the same value as `encode(digest(token, 'sha256'), 'hex')` in fn_create_pat. */
export function hashPatToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}
