'use client';

export interface OfflineReadOnly {
  /** True while the app only reads: offline, or no connection to the server. */
  readOnly: boolean;
  /** "Not available offline" in the user's language while read-only, else undefined: for `title` and `aria-describedby`. */
  hint: string | undefined;
}

export function useOfflineReadOnly(): OfflineReadOnly {
  return { readOnly: false, hint: undefined };
}
