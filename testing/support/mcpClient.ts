import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

/** An SDK client whose requests go straight to `handle` (a route handler) instead of over the network. */
export async function connectMcpClient(
  handle: (request: Request) => Promise<Response>,
  token?: string
): Promise<Client> {
  const transport = new StreamableHTTPClientTransport(new URL('http://localhost/api/mcp'), {
    fetch: async (url, init) => handle(new Request(url, init as RequestInit)),
    requestInit: token ? { headers: { authorization: `Bearer ${token}` } } : undefined,
  });
  const client = new Client({ name: 'sfs-test-client', version: '1.0.0' });
  await client.connect(transport);
  return client;
}
