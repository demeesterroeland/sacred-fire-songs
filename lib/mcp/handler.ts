import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { authenticateMcpRequest, type McpCaller } from './auth';
import { effectiveFeatures } from './enabled';
import { createMcpServer } from './server';
import { MCP_TOOLS } from './tools';
import type { McpTool } from './tools/tool';

export type McpHandlerDeps = {
  /** Both switches are on: `FEATURES.mcp` and the server env `MCP_ENABLED=true`. */
  enabled: boolean;
  authenticate(request: Request): Promise<McpCaller>;
  tools: readonly McpTool[];
};

export const defaultMcpHandlerDeps = (): McpHandlerDeps => ({
  enabled: effectiveFeatures().mcp,
  authenticate: (request) => authenticateMcpRequest(request),
  tools: MCP_TOOLS,
});

/**
 * Answers one request to `/api/mcp` (Story 8.1.4, #710). Stateless: each request is authenticated
 * and gets its own server and transport, and the answer is plain JSON.
 */
export async function handleMcpRequest(
  request: Request,
  deps: McpHandlerDeps = defaultMcpHandlerDeps()
): Promise<Response> {
  if (!deps.enabled) return new Response(null, { status: 404 });

  const caller = await deps.authenticate(request);
  const server = createMcpServer(caller, deps.tools);
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  try {
    await server.connect(transport);
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}
