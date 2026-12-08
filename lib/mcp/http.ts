import type { McpAuthError } from './errors';

export type JsonRpcId = string | number | null;

/** JSON-RPC codes the endpoint itself answers with. The exact reason is in `error.data.code`. */
export const JSON_RPC = { refused: -32000, parseError: -32700 } as const;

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

/** HTTP answer for a refused request. */
export function authErrorResponse(error: McpAuthError, id: JsonRpcId = null): Response {
  const headers = new Headers();
  if (error.status === 401 || error.status === 403) headers.set('WWW-Authenticate', bearerChallenge(error));
  return jsonRpcErrorResponse(
    error.status,
    { code: JSON_RPC.refused, message: error.message, data: { code: error.code } },
    { id, headers }
  );
}
