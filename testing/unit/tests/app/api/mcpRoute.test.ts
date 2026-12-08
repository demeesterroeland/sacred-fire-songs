// Story 8.1.4 (#710): /api/mcp behind its two switches.
import { afterEach, describe, expect, it, vi } from 'vitest';

type Handler = (request: Request) => Promise<Response>;
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] as const;

async function loadRoute(): Promise<Record<(typeof METHODS)[number], Handler>> {
  const path = '@/app/api/mcp/route';
  const route = await import(path).catch(() => null);
  expect(route, 'app/api/mcp/route must exist').not.toBeNull();
  return route;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('/api/mcp without MCP configuration', () => {
  it.each(METHODS)('answers 404 to %s', async (method) => {
    vi.stubEnv('MCP_ENABLED', undefined);
    const route = await loadRoute();
    const response = await route[method](new Request('http://localhost/api/mcp', { method }));
    expect(response.status).toBe(404);
    expect(await response.text()).toBe('');
  });
});
