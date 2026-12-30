// Story 8.1.9 (#915): an admin's global switch turns /api/mcp off while MCP_ENABLED stays true.
import { describe, expect, it, vi } from 'vitest';
import type { McpCaller } from '@/lib/mcp/auth';
import { defaultMcpHandlerDeps, handleMcpRequest, type McpHandlerDeps } from '@/lib/mcp/handler';
import { createMcpSwitch } from '@/lib/mcp/killSwitch';

const post = () =>
  new Request('http://localhost/api/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
  });

const deps = (overrides: Partial<McpHandlerDeps> = {}): McpHandlerDeps => ({
  enabled: true,
  switchedOn: async () => true,
  authenticate: vi.fn(async () => ({ kind: 'anonymous', clientIp: 'unknown', supabase: {} }) as McpCaller),
  tools: [],
  ...overrides,
});

describe('/api/mcp behind the global switch', () => {
  it('answers while the switch is on', async () => {
    expect((await handleMcpRequest(post(), deps())).status).toBe(200);
  });

  it('refuses with 503 mcp_disabled when switched off, before any token is looked at', async () => {
    const off = deps({ switchedOn: async () => false });
    const response = await handleMcpRequest(post(), off);

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      error: { message: 'MCP is switched off on this server', data: { code: 'mcp_disabled' } },
    });
    expect(off.authenticate).not.toHaveBeenCalled();
  });

  it('refuses with 503 when the switch cannot be read: it fails closed', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = deps({ switchedOn: createMcpSwitch(async () => ({ data: null, error: { code: 'XX000' } })) });
    const response = await handleMcpRequest(post(), broken);

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: { data: { code: 'unavailable' } } });
    expect(response.headers.get('retry-after')).not.toBeNull();
    expect(broken.authenticate).not.toHaveBeenCalled();
    log.mockRestore();
  });

  it('does not ask while MCP_ENABLED is off', async () => {
    const switchedOn = vi.fn(async () => true);
    expect((await handleMcpRequest(post(), deps({ enabled: false, switchedOn }))).status).toBe(404);
    expect(switchedOn).not.toHaveBeenCalled();
  });

  it('is part of the endpoint as the route builds it', () => {
    expect(defaultMcpHandlerDeps().switchedOn).toBeTypeOf('function');
  });
});

describe('reading the switch', () => {
  it.each([true, false])('says %s as the database does', async (value) => {
    await expect(createMcpSwitch(async () => ({ data: value, error: null }))()).resolves.toBe(value);
  });

  it('shares one read among requests that arrive together, and reads again afterwards', async () => {
    let answer: (value: boolean) => void = () => {};
    const read = vi.fn(
      () => new Promise<{ data: boolean; error: null }>((resolve) => (answer = (data) => resolve({ data, error: null })))
    );
    const switchedOn = createMcpSwitch(read);

    const together = [switchedOn(), switchedOn(), switchedOn()];
    answer(true);
    await expect(Promise.all(together)).resolves.toEqual([true, true, true]);
    expect(read).toHaveBeenCalledTimes(1);

    const later = switchedOn();
    answer(false);
    await expect(later).resolves.toBe(false);
    expect(read).toHaveBeenCalledTimes(2);
  });

  it('reads again after a failed read', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const read = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ data: true, error: null });
    const switchedOn = createMcpSwitch(read);

    await expect(switchedOn()).rejects.toMatchObject({ status: 503, code: 'unavailable' });
    await expect(switchedOn()).resolves.toBe(true);
    log.mockRestore();
  });
});
