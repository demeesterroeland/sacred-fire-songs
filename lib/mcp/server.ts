import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import packageJson from '@/package.json';
import type { McpCaller } from './auth';
import { hasScope } from './scopes';
import type { McpTool } from './tools/tool';

/** The MCP server for one request: it knows only the tools this caller's scopes allow. */
export function createMcpServer(caller: McpCaller, tools: readonly McpTool[]): McpServer {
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
      async (input: unknown) => ({
        content: [{ type: 'text' as const, text: JSON.stringify(await tool.run(input, caller)) }],
      })
    );
  }
  return server;
}
