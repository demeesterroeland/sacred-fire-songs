import { ErrorCode, McpError, type CallToolResult, type ReadResourceResult } from '@modelcontextprotocol/sdk/types.js';
import type { McpCaller } from './auth';
import { errorName } from './errorName';
import { McpAuthError, McpToolError } from './errors';
import type { McpResource } from './resources';
import type { McpTool, McpToolContext } from './tools/tool';

const failure = (code: string, message: string): CallToolResult => ({
  isError: true,
  content: [{ type: 'text', text: message }],
  structuredContent: { error: { code } },
});

/** The code of a database error (`PGRST301`, `42501`); it holds no data, unlike the message. */
function databaseCode(error: unknown): string | undefined {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === 'string' && /^\w{1,20}$/.test(code) ? code : undefined;
}

/** Runs a tool. Only errors meant for the client reach it; any other is logged without its message. */
export async function runTool(
  tool: McpTool,
  input: unknown,
  caller: McpCaller,
  context: McpToolContext
): Promise<CallToolResult> {
  try {
    return { content: [{ type: 'text', text: JSON.stringify(await tool.run(input, caller, context)) }] };
  } catch (error) {
    if (error instanceof McpToolError || error instanceof McpAuthError) return failure(error.code, error.message);
    console.error('[mcp] tool failed', tool.name, errorName(error), databaseCode(error));
    return failure('internal', 'internal error');
  }
}

/** Reads a resource, with the same rules for errors as a tool. */
export async function readResource(
  resource: McpResource,
  uri: URL,
  variables: Record<string, unknown>,
  caller: McpCaller,
  context: McpToolContext
): Promise<ReadResourceResult> {
  try {
    const text = await resource.read(variables, caller, context);
    return { contents: [{ uri: uri.href, mimeType: resource.mimeType, text }] };
  } catch (error) {
    if (error instanceof McpToolError) throw new McpError(ErrorCode.InvalidParams, error.message);
    console.error('[mcp] resource failed', resource.name, errorName(error), databaseCode(error));
    throw new McpError(ErrorCode.InternalError, 'internal error');
  }
}
