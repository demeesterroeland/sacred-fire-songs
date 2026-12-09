// Records the PostgREST builder calls and answers with a fixed result.
import type { SupabaseClient } from '@supabase/supabase-js';

type Result = { data: unknown; error: { message: string; hint?: string; code?: string } | null };

export function fakeClient(result: Result) {
  const calls: {
    from?: string;
    select?: string;
    update?: Record<string, unknown>;
    eq: unknown[][];
    is: unknown[][];
    order?: unknown[];
    /** Every `order` call, in the order they were made; `order` holds the last one. */
    orders: unknown[][];
    range?: unknown[];
    rpc?: unknown[];
  } = { eq: [], is: [], orders: [] };
  const builder = {
    select: (columns: string) => ((calls.select = columns), builder),
    update: (values: Record<string, unknown>) => ((calls.update = values), builder),
    eq: (...a: unknown[]) => (calls.eq.push(a), builder),
    is: (...a: unknown[]) => (calls.is.push(a), builder),
    order: (...a: unknown[]) => ((calls.order = a), calls.orders.push(a), builder),
    range: (...a: unknown[]) => ((calls.range = a), builder),
    maybeSingle: () => Promise.resolve(result),
    then: (resolve: (r: Result) => unknown) => Promise.resolve(result).then(resolve),
  };
  const client = {
    from: (table: string) => ((calls.from = table), builder),
    rpc: (...a: unknown[]) => ((calls.rpc = a), Promise.resolve(result)),
  } as unknown as SupabaseClient;
  return { client, calls };
}
