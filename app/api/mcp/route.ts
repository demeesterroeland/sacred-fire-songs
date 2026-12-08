import { handleMcpRequest } from '@/lib/mcp/handler';

/**
 * MCP endpoint for AI clients (Streamable HTTP, stateless; Story 8.1.4, #710). Every method goes
 * through the handler, so a server with MCP switched off answers 404 to all of them.
 */
const handle = (request: Request) => handleMcpRequest(request);

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE, handle as OPTIONS };
