import type { z } from 'zod';
import type { McpCaller } from '../auth';
import type { PatScope } from '../scopes';

/** What a tool knows about the request besides the caller. */
export type McpToolContext = {
  /** Origin for the web links in answers (`linkOrigin`). */
  siteOrigin: string;
};

/**
 * One MCP tool. A caller without `scope` does not see it and cannot call it. `run` reads and writes
 * only with `caller.supabase`, so row-level security decides what the caller gets; never with the
 * service role. It returns plain data, sent to the client as JSON.
 */
export type McpTool = {
  name: string;
  title: string;
  description: string;
  scope: PatScope;
  /** False for a tool that changes something; clients may ask the user first. */
  readOnly: boolean;
  inputSchema: z.ZodObject;
  run(input: unknown, caller: McpCaller, context: McpToolContext): Promise<object>;
};

/** Types `run` by the tool's own input schema. */
export function defineTool<Schema extends z.ZodObject>(
  tool: Omit<McpTool, 'inputSchema' | 'run'> & {
    inputSchema: Schema;
    run(input: z.output<Schema>, caller: McpCaller, context: McpToolContext): Promise<object>;
  }
): McpTool {
  return tool;
}
