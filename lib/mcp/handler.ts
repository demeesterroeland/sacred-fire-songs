import { readRequestBody } from '@modelcontextprotocol/sdk/server/requestBody.js';
import { UriTemplate } from '@modelcontextprotocol/sdk/shared/uriTemplate.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { configuredOrigin } from '@/lib/auth/siteRedirect';
import { authenticateMcpRequest, defaultMcpAuthDeps, type McpCaller } from './auth';
import { effectiveFeatures } from './enabled';
import { errorName } from './errorName';
import { McpAuthError } from './errors';
import { authErrorResponse, JSON_RPC, jsonRpcErrorResponse, type JsonRpcId } from './http';
import { createMcpSwitch } from './killSwitch';
import { linkOrigin } from './links';
import { MCP_PROMPTS } from './prompts';
import { MCP_RESOURCES } from './resources';
import { requireScope, type PatScope } from './scopes';
import { createMcpServer } from './server';
import { MCP_TOOLS } from './tools';
import type { McpTool } from './tools/tool';

/** Enough for a song in ChordPro; the SDK default is 4 MB. */
const MAX_BODY_BYTES = 256 * 1024;

export type McpHandlerDeps = {
  /** Both switches are on: `FEATURES.mcp` and the server env `MCP_ENABLED=true`. */
  enabled: boolean;
  /** The admin's global switch (`createMcpSwitch`); left out only where there is none, as in tests. */
  switchedOn?(): Promise<boolean>;
  authenticate(request: Request): Promise<McpCaller>;
  tools: readonly McpTool[];
  /** Origin of `SITE_URL`, or null when it is not set. */
  siteOrigin?: string | null;
  /** Spreads the retries of refused clients; `Math.random` unless a test fixes it. */
  random?: () => number;
};

/** One for the server process, so that its requests share a read. */
const mcpSwitch = createMcpSwitch(async () => defaultMcpAuthDeps().createAnonymousClient().rpc('fn_mcp_switched_on'));

export const defaultMcpHandlerDeps = (): McpHandlerDeps => ({
  enabled: effectiveFeatures().mcp,
  switchedOn: mcpSwitch,
  authenticate: (request) => authenticateMcpRequest(request),
  tools: MCP_TOOLS,
  siteOrigin: configuredOrigin(process.env.SITE_URL),
});

/**
 * The MCP transport rules ask a server to check Origin (DNS rebinding). Only browsers send it, so AI
 * clients pass; a page passes when it is this site: `SITE_URL`, or without it the requested host.
 */
function isForeignOrigin(request: Request, siteOrigin: string | null | undefined): boolean {
  const origin = request.headers.get('origin');
  if (origin === null) return false;
  if (siteOrigin) return origin !== siteOrigin;
  return !URL.canParse(origin) || new URL(origin).host !== request.headers.get('host');
}

/** The scope needed by the tool, resource or prompt a message asks for; undefined for any other message. */
function scopeOf(message: unknown, tools: readonly McpTool[]): PatScope | undefined {
  const { method, params } = (message ?? {}) as { method?: unknown; params?: { name?: unknown; uri?: unknown } };
  if (method === 'tools/call') return tools.find(({ name }) => name === params?.name)?.scope;
  const uri = params?.uri;
  if (method === 'resources/read' && typeof uri === 'string') {
    return MCP_RESOURCES.find(({ uriTemplate }) => new UriTemplate(uriTemplate).match(uri))?.scope;
  }
  if (method === 'prompts/get') return MCP_PROMPTS.find(({ name }) => name === params?.name)?.scope;
  return undefined;
}

/**
 * Refuses a message outside the caller's scopes before the MCP server sees it: the server answers every
 * message with HTTP 200, but a client needs the 401 or 403 to know what to do.
 */
function refuseOutsideScopes(message: unknown, caller: McpCaller, tools: readonly McpTool[]): Response | null {
  const scope = scopeOf(message, tools);
  if (!scope) return null;
  try {
    requireScope(caller, scope);
    return null;
  } catch (error) {
    if (error instanceof McpAuthError) return authErrorResponse(error, { id: (message as { id?: JsonRpcId }).id });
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
  if (isForeignOrigin(request, deps.siteOrigin)) {
    return jsonRpcErrorResponse(403, { code: JSON_RPC.refused, message: 'origin not allowed' });
  }
  try {
    return await answer(request, deps);
  } catch (error) {
    if (error instanceof McpAuthError) return authErrorResponse(error, { random: deps.random });
    console.error('[mcp] request failed', errorName(error));
    return jsonRpcErrorResponse(500, { code: JSON_RPC.internalError, message: 'internal error' });
  }
}

async function answer(request: Request, deps: McpHandlerDeps): Promise<Response> {
  if (deps.switchedOn && !(await deps.switchedOn())) {
    throw new McpAuthError(503, 'mcp_disabled', 'MCP is switched off on this server');
  }
  const caller = await deps.authenticate(request);

  const body = await readRequestBody(request, MAX_BODY_BYTES);
  if (body.tooLarge) {
    return jsonRpcErrorResponse(413, {
      code: JSON_RPC.invalidRequest,
      message: `invalid request: the body is larger than ${MAX_BODY_BYTES} bytes`,
    });
  }
  let message: unknown;
  try {
    message = JSON.parse(body.text);
  } catch {
    return jsonRpcErrorResponse(400, { code: JSON_RPC.parseError, message: 'parse error: the body is not JSON' });
  }
  // The rate limits count HTTP requests; a batch would put many calls in one. MCP dropped batches in 2025-06-18.
  if (Array.isArray(message)) {
    return jsonRpcErrorResponse(400, {
      code: JSON_RPC.invalidRequest,
      message: 'invalid request: batches are not supported, send one message per request',
    });
  }
  const refusal = refuseOutsideScopes(message, caller, deps.tools);
  if (refusal) return refusal;

  const server = createMcpServer(caller, deps.tools, { siteOrigin: linkOrigin(request, deps.siteOrigin) });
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
