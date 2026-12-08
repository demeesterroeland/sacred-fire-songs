export type McpAuthErrorCode =
  | 'unauthorized'
  | 'invalid_token'
  | 'insufficient_scope'
  | 'rate_limited'
  | 'not_configured'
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
