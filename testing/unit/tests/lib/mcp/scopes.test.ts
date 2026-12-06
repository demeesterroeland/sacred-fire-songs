import { describe, expect, it } from 'vitest';
import { McpAuthError } from '@/lib/mcp/errors';
import { hasScope, requireScope } from '@/lib/mcp/scopes';

const readOnly = { kind: 'token', scopes: ['songs:read'] } as const;
const everything = { kind: 'token', scopes: ['songs:read', 'library:read', 'library:write', 'songs:write'] } as const;
const anonymous = { kind: 'anonymous' } as const;

function refusal(run: () => void): McpAuthError {
  try {
    run();
  } catch (error) {
    if (error instanceof McpAuthError) return error;
    throw error;
  }
  throw new Error('expected a refusal');
}

describe('requireScope (Story 8.1.3, #709)', () => {
  it('lets a token through for a scope it has', () => {
    expect(() => requireScope(readOnly, 'songs:read')).not.toThrow();
    expect(() => requireScope(everything, 'library:write')).not.toThrow();
  });

  it('refuses a token without the scope with 403 "insufficient scope"', () => {
    const error = refusal(() => requireScope(readOnly, 'library:write'));
    expect(error.status).toBe(403);
    expect(error.code).toBe('insufficient_scope');
    expect(error.message).toBe('insufficient scope: library:write required');
    expect(error.requiredScope).toBe('library:write');
  });

  it('lets an anonymous caller read the public catalog only', () => {
    expect(() => requireScope(anonymous, 'songs:read')).not.toThrow();
    for (const scope of ['library:read', 'library:write', 'songs:write'] as const) {
      const error = refusal(() => requireScope(anonymous, scope));
      expect(error.status).toBe(401);
      expect(error.code).toBe('unauthorized');
    }
  });

  it('hasScope answers without throwing', () => {
    expect(hasScope(readOnly, 'songs:read')).toBe(true);
    expect(hasScope(readOnly, 'library:read')).toBe(false);
    expect(hasScope(anonymous, 'songs:read')).toBe(true);
    expect(hasScope(anonymous, 'library:read')).toBe(false);
  });
});
