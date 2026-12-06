import { McpAuthError } from './errors';

/** Token scopes; the same list as the CHECK constraint on personal_access_tokens.scopes (#707). */
export const PAT_SCOPES = ['songs:read', 'library:read', 'library:write', 'songs:write'] as const;
export type PatScope = (typeof PAT_SCOPES)[number];

/** A caller without a token reads the public catalog only (row-level security as `anon`). */
export const ANONYMOUS_SCOPES: readonly PatScope[] = ['songs:read'];

export type ScopedCaller = { kind: 'token'; scopes: readonly string[] } | { kind: 'anonymous' };

export function hasScope(caller: ScopedCaller, scope: PatScope): boolean {
  const scopes: readonly string[] = caller.kind === 'token' ? caller.scopes : ANONYMOUS_SCOPES;
  return scopes.includes(scope);
}

/**
 * Scope guard for MCP tools (Story 8.1.3, #709). Scopes only narrow what the owner may do; row-level
 * security still decides what the owner may see or change. A token without the scope gets 403
 * "insufficient scope"; an anonymous caller gets 401 so the client knows a token is needed.
 */
export function requireScope(caller: ScopedCaller, scope: PatScope): void {
  if (hasScope(caller, scope)) return;
  if (caller.kind === 'anonymous') {
    throw new McpAuthError(401, 'unauthorized', `authentication required: ${scope}`, { requiredScope: scope });
  }
  throw new McpAuthError(403, 'insufficient_scope', `insufficient scope: ${scope} required`, {
    requiredScope: scope,
  });
}
