import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import packageJson from '@/package.json';
import type { McpCaller } from './auth';
import { MCP_PROMPTS } from './prompts';
import { MCP_RESOURCES } from './resources';
import { hasScope } from './scopes';
import { readResource, runTool } from './toolResult';
import type { McpTool, McpToolContext } from './tools/tool';

/** The MCP server for one request: it knows only what this caller's scopes allow. */
export function createMcpServer(caller: McpCaller, tools: readonly McpTool[], context: McpToolContext): McpServer {
  const server = new McpServer(
    { name: packageJson.name, version: packageJson.version },
    // Declared here, so a caller without any of one kind gets an empty list instead of "method not found".
    { capabilities: { tools: {}, resources: {}, prompts: {} } }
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
  for (const resource of MCP_RESOURCES) {
    if (!hasScope(caller, resource.scope)) continue;
    const { title, description, mimeType } = resource;
    server.registerResource(
      resource.name,
      new ResourceTemplate(resource.uriTemplate, { list: undefined }),
      { title, description, mimeType },
      (uri, variables) => readResource(resource, uri, variables, caller, context)
    );
  }
  for (const prompt of MCP_PROMPTS) {
    if (!hasScope(caller, prompt.scope)) continue;
    const { title, description, argsSchema } = prompt;
    server.registerPrompt(prompt.name, { title, description, argsSchema }, (args) => ({
      messages: [{ role: 'user', content: { type: 'text', text: prompt.text(args) } }],
    }));
  }
  return server;
}
