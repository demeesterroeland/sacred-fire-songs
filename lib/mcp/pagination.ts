import { z } from 'zod';
import { toolInvalidInput } from './errors';

/** Rows per page of every MCP list tool. There is no bulk export: a larger `limit` gets the maximum. */
export const MCP_PAGE_SIZE = { default: 20, max: 50 } as const;

/** Input fields of a list tool: `z.object({ …, ...pageInput })`. */
export const pageInput = {
  limit: z
    .number()
    .int()
    .min(1)
    .optional()
    .describe(`Results per page (default ${MCP_PAGE_SIZE.default}, at most ${MCP_PAGE_SIZE.max}).`),
  cursor: z.string().max(1_000).optional().describe('nextCursor of the previous page; leave out for the first page.'),
};

export type Page<Row> = { items: Row[]; /** Null on the last page. */ nextCursor: string | null };

export type PageSource<Row, Position> = {
  /** Shape of a position, to check a cursor: it comes from the client, so it can hold anything. */
  position: z.ZodType<Position>;
  /** Reads `count` rows after the position, in a fixed order. */
  fetch(count: number, after?: Position): Promise<Row[]>;
  /** The position after `last`: a key of that row, or an offset (`(after ?? 0) + size`). */
  next(last: Row, size: number, after?: Position): Position;
};

function decodeCursor<Position>(cursor: string, schema: z.ZodType<Position>): Position {
  try {
    return schema.parse(JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')));
  } catch {
    throw toolInvalidInput('unknown cursor, start again without one');
  }
}

/** One page, never more than `MCP_PAGE_SIZE.max` rows whatever the client asks or `fetch` returns. */
export async function paginate<Row, Position>(
  input: { limit?: number; cursor?: string },
  source: PageSource<Row, Position>
): Promise<Page<Row>> {
  const size = Math.min(input.limit ?? MCP_PAGE_SIZE.default, MCP_PAGE_SIZE.max);
  const after = input.cursor === undefined ? undefined : decodeCursor(input.cursor, source.position);
  // One row more than the page tells whether there is a next page.
  const rows = await source.fetch(size + 1, after);
  const items = rows.slice(0, size);
  if (rows.length <= size) return { items, nextCursor: null };
  const position = source.next(items[size - 1], size, after);
  return { items, nextCursor: Buffer.from(JSON.stringify(position)).toString('base64url') };
}

/**
 * One page of a list that `load` builds whole (a search or an index the app filters in memory), with the
 * size of the whole list. The cursor is an offset.
 */
export async function paginateList<Row>(
  input: { limit?: number; cursor?: string },
  load: () => Promise<readonly Row[]>
): Promise<Page<Row> & { total: number }> {
  let total = 0;
  const page = await paginate<Row, number>(input, {
    position: z.number().int().min(0),
    fetch: async (count, offset = 0) => {
      const rows = await load();
      total = rows.length;
      return rows.slice(offset, offset + count);
    },
    next: (_last, size, offset = 0) => offset + size,
  });
  return { total, ...page };
}
