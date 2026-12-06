import { describe, expect, it } from 'vitest';
import { hashPatToken, parseBearerToken } from '@/lib/mcp/token';

const VALID = `sfs_pat_${'aB3'.repeat(16)}`;

describe('parseBearerToken (Story 8.1.3, #709)', () => {
  it('finds no credential when the header is missing or blank', () => {
    expect(parseBearerToken(null)).toEqual({ kind: 'none' });
    expect(parseBearerToken(undefined)).toEqual({ kind: 'none' });
    expect(parseBearerToken('   ')).toEqual({ kind: 'none' });
  });

  it('reads a personal access token from a Bearer header, scheme case-insensitive', () => {
    expect(parseBearerToken(`Bearer ${VALID}`)).toEqual({ kind: 'pat', token: VALID });
    expect(parseBearerToken(`bearer   ${VALID}  `)).toEqual({ kind: 'pat', token: VALID });
  });

  it('marks any other credential as malformed, so it is refused instead of read as anonymous', () => {
    expect(parseBearerToken(`Basic ${VALID}`)).toEqual({ kind: 'malformed' });
    expect(parseBearerToken('Bearer')).toEqual({ kind: 'malformed' });
    expect(parseBearerToken('Bearer sfs_pat_short')).toEqual({ kind: 'malformed' });
    expect(parseBearerToken(`Bearer ${VALID}x`)).toEqual({ kind: 'malformed' });
    expect(parseBearerToken(`Bearer ${VALID.replace('sfs_pat_', 'sfs_xxx_')}`)).toEqual({ kind: 'malformed' });
    expect(parseBearerToken(`Bearer ${VALID.slice(0, -1)}-`)).toEqual({ kind: 'malformed' });
    expect(parseBearerToken('Bearer eyJhbGciOiJIUzI1NiJ9.e30.sig')).toEqual({ kind: 'malformed' });
  });
});

describe('hashPatToken', () => {
  it('is the lowercase hex SHA-256 the database stores (fn_create_pat)', () => {
    // SHA-256("abc"), FIPS 180-2 test vector.
    expect(hashPatToken('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(hashPatToken(VALID)).toMatch(/^[0-9a-f]{64}$/);
  });
});
