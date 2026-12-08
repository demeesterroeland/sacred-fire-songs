// Story 8.1.4 (#710): no bulk export. Every list tool pages with the same cap and opaque cursor.
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

const CATALOG = Array.from({ length: 120 }, (_, n) => ({ id: n }));

async function loadPagination() {
  const path = '@/lib/mcp/pagination';
  const mod = await import(path).catch(() => null);
  expect(mod?.paginate, 'lib/mcp/pagination must export paginate').toBeTypeOf('function');
  return mod as typeof import('@/lib/mcp/pagination');
}

/** Pages through CATALOG by id. */
const byId = () => ({
  position: z.number().int(),
  fetch: vi.fn(async (count: number, after?: number) => {
    const start = after === undefined ? 0 : after + 1;
    return CATALOG.slice(start, start + count);
  }),
  next: (last: { id: number }) => last.id,
});

describe('paginate', () => {
  it('returns at most the cap with a cursor when a client asks for 10000', async () => {
    const { paginate, MCP_PAGE_SIZE } = await loadPagination();
    const source = byId();
    const page = await paginate({ limit: 10_000 }, source);
    expect(page.items).toHaveLength(MCP_PAGE_SIZE.max);
    expect(page.nextCursor).toBeTypeOf('string');
    expect(source.fetch).toHaveBeenCalledWith(MCP_PAGE_SIZE.max + 1, undefined);
  });

  it('keeps the cap when the source returns more than asked', async () => {
    const { paginate, MCP_PAGE_SIZE } = await loadPagination();
    const page = await paginate({}, { ...byId(), fetch: async () => CATALOG });
    expect(page.items).toHaveLength(MCP_PAGE_SIZE.default);
  });

  it('gives every row once and ends without a cursor', async () => {
    const { paginate } = await loadPagination();
    const seen: number[] = [];
    let cursor: string | undefined;
    do {
      const page = await paginate({ limit: 40, cursor }, byId());
      seen.push(...page.items.map(({ id }) => id));
      cursor = page.nextCursor ?? undefined;
    } while (cursor);
    expect(seen).toEqual(CATALOG.map(({ id }) => id));
  });

  it('can page by offset', async () => {
    const { paginate } = await loadPagination();
    const byOffset = {
      position: z.number().int(),
      fetch: async (count: number, offset = 0) => CATALOG.slice(offset, offset + count),
      next: (_last: unknown, size: number, offset = 0) => offset + size,
    };
    const first = await paginate({ limit: 10 }, byOffset);
    const second = await paginate({ limit: 10, cursor: first.nextCursor! }, byOffset);
    expect(second.items[0]).toEqual({ id: 10 });
  });

  it.each([
    ['not base64url JSON', '%%%'],
    ['of another tool', Buffer.from('"title"').toString('base64url')],
  ])('refuses a cursor that is %s, without a query', async (_name, cursor) => {
    const { paginate } = await loadPagination();
    const source = byId();
    await expect(paginate({ cursor }, source)).rejects.toMatchObject({ name: 'McpToolError', code: 'invalid_input' });
    expect(source.fetch).not.toHaveBeenCalled();
  });

  it('offers list tools one input schema, which refuses a page size below 1', async () => {
    const { pageInput } = await loadPagination();
    const schema = z.object({ query: z.string(), ...pageInput });
    expect(schema.safeParse({ query: 'agua', limit: 10_000 }).success).toBe(true);
    expect(schema.safeParse({ query: 'agua', limit: 0 }).success).toBe(false);
  });
});
