/**
 * Every row of a query, in requests of at most `PAGE`: the data API silently stops at its `max_rows`.
 * The query needs a total order. It goes on until a page is empty, because a server with a lower
 * `max_rows` answers with short pages that are not the end.
 */
const PAGE = 1000;

export async function fetchAllRows<Row>(
  query: (from: number, to: number) => PromiseLike<{ data: unknown; error: unknown }>
): Promise<Row[]> {
  const rows: Row[] = [];
  for (;;) {
    const { data, error } = await query(rows.length, rows.length + PAGE - 1);
    if (error) throw error;
    const page = (data ?? []) as Row[];
    if (page.length === 0) return rows;
    rows.push(...page);
  }
}
