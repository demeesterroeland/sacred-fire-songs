/**
 * In-memory stand-in for the part of the Supabase client the MCP read tools use (Story 8.1.5, #711).
 * A table holds exactly the rows the caller's row-level security would show, each with its embeds, so a
 * hidden row is one that is not there. Shared by Vitest and the Cucumber @unit steps.
 */
import type { SupabaseClient } from '@supabase/supabase-js';

type Row = Record<string, unknown>;

export type McpCatalog = {
  tables?: Record<string, Row[]>;
  /** Rows of a database function. */
  functions?: Record<string, Row[]>;
};

/** `a.lt.x,and(a.eq.x,b.lt.y)`: the keyset condition of `songsQuery`. */
const KEYSET = /^(\w+)\.lt\.([^,]+),and\(\1\.eq\.\2,(\w+)\.lt\.([^)]+)\)$/;

/** The data API gives at most this many rows per request (`max_rows`). */
const MAX_ROWS = 1000;

const compare = (a: unknown, b: unknown) => String(a ?? '').localeCompare(String(b ?? ''), 'en');

class Query implements PromiseLike<{ data: unknown; error: null }> {
  private rows: Row[];
  private orders: [string, boolean][] = [];
  private from = 0;
  private to = Number.POSITIVE_INFINITY;
  private single = false;

  constructor(rows: Row[]) {
    this.rows = [...rows];
  }

  select() {
    return this;
  }

  eq(column: string, value: unknown) {
    this.rows = this.rows.filter((row) => row[column] === value);
    return this;
  }

  or(condition: string) {
    const keyset = KEYSET.exec(condition);
    if (!keyset) throw new Error(`the fake catalog does not know the condition ${condition}`);
    const [, column, value, tie, tieValue] = keyset;
    this.rows = this.rows.filter(
      (row) => compare(row[column], value) < 0 || (compare(row[column], value) === 0 && compare(row[tie], tieValue) < 0)
    );
    return this;
  }

  order(column: string, options: { ascending?: boolean } = {}) {
    this.orders.push([column, options.ascending ?? true]);
    return this;
  }

  limit(count: number) {
    this.to = this.from + count;
    return this;
  }

  range(from: number, to: number) {
    this.from = from;
    this.to = to + 1;
    return this;
  }

  maybeSingle() {
    this.single = true;
    return this;
  }

  then<A = { data: unknown; error: null }, B = never>(
    onfulfilled?: ((value: { data: unknown; error: null }) => A | PromiseLike<A>) | null,
    onrejected?: ((reason: unknown) => B | PromiseLike<B>) | null
  ): PromiseLike<A | B> {
    const sorted = [...this.rows].sort((a, b) => {
      for (const [column, ascending] of this.orders) {
        const order = compare(a[column], b[column]);
        if (order !== 0) return ascending ? order : -order;
      }
      return 0;
    });
    const page = sorted.slice(this.from, Math.min(this.to, this.from + MAX_ROWS));
    return Promise.resolve({ data: this.single ? (page[0] ?? null) : page, error: null }).then(onfulfilled, onrejected);
  }
}

export function mcpCatalog({ tables = {}, functions = {} }: McpCatalog): SupabaseClient {
  return {
    from: (table: string) => new Query(tables[table] ?? []),
    rpc: (name: string) => new Query(functions[name] ?? []),
  } as unknown as SupabaseClient;
}
