// Story 8.1.4 (#710): /api/mcp behind its two switches.
import { afterEach, describe, expect, it, vi } from 'vitest';

// No database here: the admin's global switch (Story 8.1.9) is on.
vi.mock('@/lib/mcp/killSwitch', () => ({ createMcpSwitch: () => async () => true }));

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

describe('/api/mcp with MCP_ENABLED=true', () => {
  it('is there: it asks a GET for a POST and refuses a malformed token', async () => {
    vi.stubEnv('MCP_ENABLED', 'true');
    const route = await loadRoute();
    const get = await route.GET(new Request('http://localhost/api/mcp'));
    expect(get.status).toBe(405);
    const post = await route.POST(
      new Request('http://localhost/api/mcp', { method: 'POST', headers: { authorization: 'Bearer junk' }, body: '{}' })
    );
    expect(post.status).toBe(401);
    expect(post.headers.get('www-authenticate')).toMatch(/^Bearer /);
  });
});
