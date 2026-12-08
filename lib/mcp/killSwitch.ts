import { errorName } from './errorName';
import { McpAuthError } from './errors';

/**
 * The global MCP switch an admin turns off to respond to abuse (Story 8.1.9, #915). It comes on top of
 * `MCP_ENABLED` and is stored in the database (`mcp_settings`), so it works without a restart.
 */

export type ReadMcpSwitch = () => PromiseLike<{ data: unknown; error: { code?: string } | null }>;

const switchUnavailable = () =>
  new McpAuthError(503, 'unavailable', 'MCP cannot be checked right now: try again shortly', { retryAfterSeconds: 1 });

/**
 * Asks the database each time, so a flip takes effect at once. Requests that arrive while a read is
 * under way share its answer: the check runs before the rate limits, so a flood must not become a
 * flood of queries. A switch that cannot be read counts as a refusal, never as "on".
 */
export function createMcpSwitch(read: ReadMcpSwitch): () => Promise<boolean> {
  let pending: Promise<boolean> | null = null;

  const ask = async (): Promise<boolean> => {
    try {
      const { data, error } = await read();
      if (!error && typeof data === 'boolean') return data;
      console.error('[mcp] switch read failed', error?.code);
    } catch (error) {
      console.error('[mcp] switch read failed', errorName(error));
    }
    throw switchUnavailable();
  };

  return () => (pending ??= ask().finally(() => (pending = null)));
}
