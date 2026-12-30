import type { McpAuthError } from './errors';

export type JsonRpcId = string | number | null;

/** JSON-RPC codes the endpoint itself answers with. The exact reason is in `error.data.code`. */
export const JSON_RPC = { refused: -32000, invalidRequest: -32600, internalError: -32603, parseError: -32700 } as const;

export function jsonRpcErrorResponse(
  status: number,
  error: { code: number; message: string; data?: object },
  options: { id?: JsonRpcId; headers?: HeadersInit } = {}
): Response {
  return Response.json({ jsonrpc: '2.0', id: options.id ?? null, error }, { status, headers: options.headers });
}

/** The WWW-Authenticate challenge (RFC 6750); a caller that sent no token gets no `error` code. */
function bearerChallenge(error: McpAuthError): string {
  const parts = ['realm="sacred-fire-songs"'];
  if (error.code !== 'unauthorized') parts.push(`error="${error.code}"`);
  if (error.requiredScope) parts.push(`scope="${error.requiredScope}"`);
  return `Bearer ${parts.join(', ')}`;
}

/**
 * Seconds for Retry-After. Clients that got 503 `unavailable` were refused at the same moment, so
 * each waits 0 to 2 seconds longer than asked, or they would all come back together.
 */
function retryAfter(error: McpAuthError, random: () => number): number | undefined {
  if (error.retryAfterSeconds === undefined || error.code !== 'unavailable') return error.retryAfterSeconds;
  return error.retryAfterSeconds + Math.floor(random() * 3);
}

/** HTTP answer for a refused request. */
export function authErrorResponse(
  error: McpAuthError,
  { id = null, random = Math.random }: { id?: JsonRpcId; random?: () => number } = {}
): Response {
  const headers = new Headers();
  const seconds = retryAfter(error, random);
  if (seconds !== undefined) headers.set('Retry-After', String(seconds));
  if (error.status === 401 || error.status === 403) headers.set('WWW-Authenticate', bearerChallenge(error));
  return jsonRpcErrorResponse(
    error.status,
    { code: JSON_RPC.refused, message: error.message, data: { code: error.code } },
    { id, headers }
  );
}
