/**
 * What the log may say about an error of a token session: its class name, never its message, which
 * can quote the session JWT (#710).
 */
export const errorName = (error: unknown): string => (error instanceof Error ? error.name : typeof error);
