import type { McpCaller } from '../auth';
import type { PatScope } from '../scopes';
import type { McpToolContext } from '../tools/tool';

/**
 * One MCP resource template. A caller without `scope` does not see it and cannot read it. `read` follows the rules of a
 * tool's `run` (see `tools/tool.ts`): the caller's own client only, and `McpToolError` for an answer the client may see.
 * Resources are read by id; none is listed, so a client cannot walk the catalog through them.
 */
export type McpResource = {
  name: string;
  title: string;
  description: string;
  mimeType: string;
  /** RFC 6570, such as `sfs://songs/{id}`. */
  uriTemplate: string;
  scope: PatScope;
  /** The text of the resource whose address holds these values. */
  read(variables: Record<string, string | string[]>, caller: McpCaller, context: McpToolContext): Promise<string>;
};
