import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import packageJson from '@/package.json';
import type { McpCaller } from './auth';
import { hasScope } from './scopes';
import { runTool } from './toolResult';
import type { McpTool, McpToolContext } from './tools/tool';

/** The MCP server for one request: it knows only the tools this caller's scopes allow. */
export function createMcpServer(caller: McpCaller, tools: readonly McpTool[], context: McpToolContext): McpServer {
  const server = new McpServer(
    { name: packageJson.name, version: packageJson.version },
    // Declared here, so a caller without any tool gets an empty list instead of "method not found".
    { capabilities: { tools: {} } }
  );
  for (const tool of tools) {
    if (!hasScope(caller, tool.scope)) continue;
    server.registerTool(
      tool.name,
      {
        title: tool.title,
        description: tool.description,
        inputSchema: tool.inputSchema,
        annotations: { readOnlyHint: tool.readOnly },
      },
      (input: unknown) => runTool(tool, input, caller, context)
    );
  }
  return server;
}
