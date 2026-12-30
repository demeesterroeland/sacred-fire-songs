// Story 4.6.11 (#849): a take can become private while a page is open, so returning to the tab
// loads the recordings again. Switching back and forth does not repeat the requests.

export const RETURN_REFRESH_MS = 5_000;

/** For `refetchOnWindowFocus`: `"always"` also refreshes data that would still count as fresh. */
export function refetchSongRecordingsOnReturn(query: {
  state: { dataUpdatedAt: number; errorUpdatedAt: number };
}): boolean | "always" {
  const loadedAt = Math.max(query.state.dataUpdatedAt, query.state.errorUpdatedAt);
  return Date.now() - loadedAt >= RETURN_REFRESH_MS ? "always" : false;
}
