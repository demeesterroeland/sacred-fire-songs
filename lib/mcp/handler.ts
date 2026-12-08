import { readRequestBody } from '@modelcontextprotocol/sdk/server/requestBody.js';
import { UriTemplate } from '@modelcontextprotocol/sdk/shared/uriTemplate.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { configuredOrigin } from '@/lib/auth/siteRedirect';
import { authenticateMcpRequest, type McpCaller } from './auth';
import { effectiveFeatures } from './enabled';
import { errorName } from './errorName';
import { McpAuthError } from './errors';
import { authErrorResponse, JSON_RPC, jsonRpcErrorResponse, type JsonRpcId } from './http';
import { MCP_RESOURCES } from './resources';
import type { McpResource } from './resources/resource';
import { MCP_PROMPTS } from './prompts';
import type { McpPrompt } from './prompts/prompt';
import { requireScope, type PatScope } from './scopes';
import { createMcpServer } from './server';
import { MCP_TOOLS } from './tools';
import type { McpTool } from './tools/tool';

/** Enough for a song in ChordPro; the SDK default is 4 MB. */
const MAX_BODY_BYTES = 256 * 1024;

export type McpHandlerDeps = {
  /** Both switches are on: `FEATURES.mcp` and the server env `MCP_ENABLED=true`. */
  enabled: boolean;
  authenticate(request: Request): Promise<McpCaller>;
  tools: readonly McpTool[];
  resources?: readonly McpResource[];
  prompts?: readonly McpPrompt[];
  /** Origin of `SITE_URL`, or null when it is not set. */
  siteOrigin?: string | null;
  /** Spreads the retries of refused clients; `Math.random` unless a test fixes it. */
  random?: () => number;
};

export const defaultMcpHandlerDeps = (): McpHandlerDeps => ({
  enabled: effectiveFeatures().mcp,
  authenticate: (request) => authenticateMcpRequest(request),
  tools: MCP_TOOLS,
  resources: MCP_RESOURCES,
  prompts: MCP_PROMPTS,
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

/** The scope of the tool, resource or prompt a message asks for, or undefined when it asks for none. */
function scopeAskedBy(message: unknown, deps: McpHandlerDeps): PatScope | undefined {
  const { method, params } = (message ?? {}) as { method?: unknown; params?: { name?: unknown; uri?: unknown } };
  if (method === 'tools/call') return deps.tools.find(({ name }) => name === params?.name)?.scope;
  if (method === 'prompts/get') return deps.prompts?.find(({ name }) => name === params?.name)?.scope;
  if (method === 'resources/read') {
    const uri = params?.uri;
    if (typeof uri !== 'string') return undefined;
    return deps.resources?.find(({ uriTemplate }) => new UriTemplate(uriTemplate).match(uri))?.scope;
  }
  return undefined;
}

/**
 * Refuses a call outside the caller's scopes before the MCP server sees it: the server answers every call with HTTP
 * 200, but a client needs the 401 or 403 to know what to do.
 */
function refuseOutsideScopes(message: unknown, caller: McpCaller, deps: McpHandlerDeps): Response | null {
  const scope = scopeAskedBy(message, deps);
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
  const refusal = refuseOutsideScopes(message, caller, deps);
  if (refusal) return refusal;

  const server = createMcpServer(caller, deps.tools, deps.resources, deps.prompts);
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
