import type { z } from 'zod';
import type { McpCaller } from '../auth';
import type { PatScope } from '../scopes';

/**
 * One MCP prompt. A caller without `scope` does not see it and cannot get it. `build` follows the rules of a tool's
 * `run` (see `tools/tool.ts`) and returns the text of one user message.
 */
export type McpPrompt = {
  name: string;
  title: string;
  description: string;
  scope: PatScope;
  /** Prompt arguments are strings. */
  argsSchema: Record<string, z.ZodType<string | undefined>>;
  build(args: unknown, caller: McpCaller): Promise<string>;
};

/** Types `build` by the prompt's own arguments. */
export function definePrompt<Shape extends McpPrompt['argsSchema']>(
  prompt: Omit<McpPrompt, 'argsSchema' | 'build'> & {
    argsSchema: Shape;
    build(args: z.output<z.ZodObject<Shape>>, caller: McpCaller): Promise<string>;
  }
): McpPrompt {
  return prompt;
}
