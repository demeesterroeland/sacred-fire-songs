import { effectiveFeatures } from './enabled';

export type McpHandlerDeps = {
  /** Both switches are on: `FEATURES.mcp` and the server env `MCP_ENABLED=true`. */
  enabled: boolean;
};

export const defaultMcpHandlerDeps = (): McpHandlerDeps => ({
  enabled: effectiveFeatures().mcp,
});

/** Answers one request to `/api/mcp` (Story 8.1.4, #710). */
export async function handleMcpRequest(
  request: Request,
  deps: McpHandlerDeps = defaultMcpHandlerDeps()
): Promise<Response> {
  if (!deps.enabled) return new Response(null, { status: 404 });
  return new Response(null, { status: 501 });
}
