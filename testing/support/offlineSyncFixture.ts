/**
 * A stand-in for the Supabase client in tests of the offline library sync (Story 4.3.4, #360): tables in memory, the
 * few query methods the sync uses, and row-level security reduced to "these are the rows this session may read".
 * Shared by Vitest and Cucumber.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { FULL_BATCH, USER_A } from './offlineLibraryFixture';

type Row = Record<string, unknown>;
export type FakeTables = Record<string, Row[]>;

export interface FakeQuery {
  table: string;
  ids?: string[];
}

export interface FakeServer {
  client: SupabaseClient;
  tables: FakeTables;
  /** Every request that reached the server, in order. */
  queries: FakeQuery[];
  /** Called before each answer; throw or return an error to make the request fail. */
  before?: (query: FakeQuery) => void | { message: string };
}

/** What the server holds for user A: the rows of `FULL_BATCH`, as tables. */
export function tablesOfUserA(): FakeTables {
  const playlists = FULL_BATCH.playlists ?? [];
  const items = playlists.flatMap((playlist) =>
    playlist.items.map(({ composition_id, ...item }) => ({
      ...item, playlist_id: playlist.id, song_versions: { composition_id },
    }))
  );
  return {
    compositions: (FULL_BATCH.songs ?? []) as unknown as Row[],
    songbooks: (FULL_BATCH.songbooks ?? []) as unknown as Row[],
    categories: (FULL_BATCH.categories ?? []) as unknown as Row[],
    playlists: playlists.map((playlist) => {
      const row: Partial<typeof playlist> = { ...playlist };
      delete row.items;
      return row as Row;
    }),
    playlist_items: [
      ...items,
      { id: 'item-fav', playlist_id: 'pl-fav', song_version_id: 'river-original', order_index: 0, created_at: '2026-10-06T10:00:00Z', transposition_override: null, song_versions: { composition_id: 'song-river' } },
    ],
    song_views: [
      { user_id: USER_A, song_id: 'song-river', viewed_at: '2026-12-01T10:00:00Z' },
      { user_id: USER_A, song_id: 'song-draft', viewed_at: '2026-12-02T10:00:00Z' },
    ],
  };
}

/** `column.eq.value,column.eq.value`: true when one of them matches. */
const matchesOr = (row: Row, filter: string) =>
  filter.split(',').some((part) => {
    const [column, , value] = part.split('.');
    return String(row[column]) === value;
  });

export function fakeServer(tables: FakeTables = tablesOfUserA(), maxRows = 1000): FakeServer {
  const server: FakeServer = { client: undefined as unknown as SupabaseClient, tables, queries: [] };
  const from = (table: string) => {
    const query: FakeQuery = { table };
    let limit = maxRows;
    const tests: ((row: Row) => boolean)[] = [];
    const orders: { column: string; ascending: boolean }[] = [];
    const answer = async () => {
      server.queries.push(query);
      const error = server.before?.(query);
      if (error) return { data: null, error };
      const rows = (server.tables[table] ?? []).filter((row) => tests.every((test) => test(row)));
      rows.sort((a, b) => {
        for (const { column, ascending } of orders) {
          const [x, y] = [String(a[column]), String(b[column])];
          if (x !== y) return (x < y ? -1 : 1) * (ascending ? 1 : -1);
        }
        return 0;
      });
      return { data: structuredClone(rows.slice(0, limit)), error: null };
    };
    const builder = {
      select: () => builder,
      eq: (column: string, value: unknown) => (tests.push((row) => row[column] === value), builder),
      gt: (column: string, value: string) => (tests.push((row) => String(row[column]) > value), builder),
      in: (column: string, values: string[]) => {
        query.ids = values;
        tests.push((row) => values.includes(String(row[column])));
        return builder;
      },
      or: (filter: string) => (tests.push((row) => matchesOr(row, filter)), builder),
      order: (column: string, options?: { ascending?: boolean }) => {
        orders.push({ column, ascending: options?.ascending ?? true });
        return builder;
      },
      limit: (count: number) => ((limit = Math.min(count, maxRows)), builder),
      then: (resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) => answer().then(resolve, reject),
    };
    return builder;
  };
  server.client = { from } as unknown as SupabaseClient;
  return server;
}
