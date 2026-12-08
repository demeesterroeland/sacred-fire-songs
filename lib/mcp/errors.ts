export type McpAuthErrorCode =
  | 'unauthorized'
  | 'invalid_token'
  | 'insufficient_scope'
  | 'rate_limited'
  | 'not_configured'
  /** An admin switched MCP off for everyone (503). */
  | 'mcp_disabled'
  /** The token could not be checked in time (503); it says nothing about the token itself. */
  | 'unavailable';

export class McpAuthError extends Error {
  readonly status: number;
  readonly code: McpAuthErrorCode;
  readonly requiredScope?: string;
  readonly retryAfterSeconds?: number;

  constructor(
    status: number,
    code: McpAuthErrorCode,
    message: string,
    details: { requiredScope?: string; retryAfterSeconds?: number } = {}
  ) {
    super(message);
    this.name = 'McpAuthError';
    this.status = status;
    this.code = code;
    this.requiredScope = details.requiredScope;
    this.retryAfterSeconds = details.retryAfterSeconds;
  }
}

export type McpToolErrorCode = 'not_found' | 'invalid_input' | 'not_allowed' | 'forbidden';

/** An answer a tool gives on purpose: its message goes to the client, so it holds no internal detail. */
export class McpToolError extends Error {
  readonly code: McpToolErrorCode;

  constructor(code: McpToolErrorCode, message: string) {
    super(message);
    this.name = 'McpToolError';
    this.code = code;
  }
}

/** Also for a row the caller may not see: the answer never tells the two apart. */
export const toolNotFound = (what: string) => new McpToolError('not_found', `not found: ${what}`);
export const toolInvalidInput = (why: string) => new McpToolError('invalid_input', `invalid input: ${why}`);
export const toolNotAllowed = (why: string) => new McpToolError('not_allowed', `not allowed: ${why}`);
/** The token is fine and has the scope, but the role of its owner does not allow this. */
export const toolForbidden = (why: string) => new McpToolError('forbidden', `forbidden: ${why}`);
