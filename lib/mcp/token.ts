export type BearerCredential = { kind: 'none' } | { kind: 'malformed' } | { kind: 'pat'; token: string };

export function parseBearerToken(_authorization: string | null | undefined): BearerCredential {
  return { kind: 'none' };
}

export function hashPatToken(_token: string): string {
  return '';
}
