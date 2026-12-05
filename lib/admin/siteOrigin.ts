/**
 * Origin the invitation link returns to (Story 3.6.2, #275). The link ends up in an e-mail, so the
 * origin must not come from request headers in production: a forged `Host` / `X-Forwarded-Host` would
 * point the invitation at another site. `SITE_URL` is required there; the header fallback exists for
 * local development only. `null` = not configured.
 */
export interface HeaderReader {
  get(name: string): string | null;
}

export function resolveSiteOrigin(input: { siteUrl: string | undefined; nodeEnv: string | undefined; headers: HeaderReader }): string | null {
  const configured = input.siteUrl?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (input.nodeEnv !== 'development') return null;
  const host = input.headers.get('x-forwarded-host') ?? input.headers.get('host') ?? 'localhost:3000';
  const proto = input.headers.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}
