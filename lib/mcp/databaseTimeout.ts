/** The longest one database request of an MCP call may take. */
export const MCP_DB_TIMEOUT_MS = 10_000;

/** Statuses whose response may not be given a body. */
const NO_BODY = [204, 205, 304];

/**
 * `fetch` for the Supabase clients of MCP callers: a request to a hung database is aborted, so it does
 * not hold the MCP request open. It ends as an `AbortError`, which PostgREST does not retry.
 */
export const fetchWithDatabaseTimeout: typeof fetch = async (input, init) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MCP_DB_TIMEOUT_MS);
  const signal = init?.signal ? AbortSignal.any([init.signal, controller.signal]) : controller.signal;
  try {
    const response = await fetch(input, { ...init, signal });
    // Read here, so the time limit covers a body that stops halfway too.
    const body = NO_BODY.includes(response.status) ? null : await response.arrayBuffer();
    return new Response(body, { status: response.status, statusText: response.statusText, headers: response.headers });
  } finally {
    clearTimeout(timer);
  }
};
