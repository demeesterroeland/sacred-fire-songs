import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { authenticateMcpRequest, type McpCaller } from './auth';
import { effectiveFeatures } from './enabled';
import { errorName } from './errorName';
import { McpAuthError } from './errors';
import { authErrorResponse, JSON_RPC, jsonRpcErrorResponse, type JsonRpcId } from './http';
import { requireScope } from './scopes';
import { createMcpServer } from './server';
import { MCP_TOOLS } from './tools';
import type { McpTool } from './tools/tool';

export type McpHandlerDeps = {
  /** Both switches are on: `FEATURES.mcp` and the server env `MCP_ENABLED=true`. */
  enabled: boolean;
  authenticate(request: Request): Promise<McpCaller>;
  tools: readonly McpTool[];
  /** Spreads the retries of refused clients; `Math.random` unless a test fixes it. */
  random?: () => number;
};

export const defaultMcpHandlerDeps = (): McpHandlerDeps => ({
  enabled: effectiveFeatures().mcp,
  authenticate: (request) => authenticateMcpRequest(request),
  tools: MCP_TOOLS,
});

/**
 * Refuses a call of a tool outside the caller's scopes before the MCP server sees it: the server
 * answers every call with HTTP 200, but a client needs the 401 or 403 to know what to do.
 */
function refuseToolOutsideScopes(message: unknown, caller: McpCaller, tools: readonly McpTool[]): Response | null {
  const { id, method, params } = (message ?? {}) as { id?: JsonRpcId; method?: unknown; params?: { name?: unknown } };
  if (method !== 'tools/call') return null;
  const tool = tools.find(({ name }) => name === params?.name);
  if (!tool) return null;
  try {
    requireScope(caller, tool.scope);
    return null;
  } catch (error) {
    if (error instanceof McpAuthError) return authErrorResponse(error, { id });
    throw error;
  }
}

/**
 * Answers one request to `/api/mcp` (Story 8.1.4, #710). Stateless: each request is authenticated
 * and gets its own server and transport, and the answer is plain JSON.
 */
export async function handleMcpRequest(
  request: Request,
  deps: McpHandlerDeps = defaultMcpHandlerDeps()
): Promise<Response> {
  if (!deps.enabled) return new Response(null, { status: 404 });
  // Stateless: no stream to open with GET and no session to end with DELETE.
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  try {
    return await answer(request, deps);
  } catch (error) {
    if (error instanceof McpAuthError) return authErrorResponse(error, { random: deps.random });
    console.error('[mcp] request failed', errorName(error));
    return jsonRpcErrorResponse(500, { code: JSON_RPC.internalError, message: 'internal error' });
  }
}

async function answer(request: Request, deps: McpHandlerDeps): Promise<Response> {
  const caller = await deps.authenticate(request);

  let message: unknown;
  try {
    message = await request.json();
  } catch {
    return jsonRpcErrorResponse(400, { code: JSON_RPC.parseError, message: 'parse error: the body is not JSON' });
  }
  const refusal = refuseToolOutsideScopes(message, caller, deps.tools);
  if (refusal) return refusal;

  const server = createMcpServer(caller, deps.tools);
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  try {
    await server.connect(transport);
    return await transport.handleRequest(request, { parsedBody: message });
  } finally {
    await server.close();
  }
}
