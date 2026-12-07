/**
 * Redirects of the e-mail link handlers (`/auth/confirm`, `/auth/callback`), #715.
 *
 * Behind a reverse proxy `request.url` is the address the server listens on (`0.0.0.0:3000` in the Docker
 * image), so it must never be the base of a redirect. The base is `SITE_URL`, the configured public address.
 * `x-forwarded-host` is never used: a request that reaches the app directly can set it to any host.
 */
import { NextResponse } from 'next/server';
import { safeNextPath } from '@/lib/auth/safeNext';

/** The origin of `SITE_URL`, or null when it is unset or not an absolute http(s) address. */
export function configuredOrigin(siteUrl: string | undefined): string | null {
  if (!siteUrl?.trim()) return null;
  try {
    const url = new URL(siteUrl.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * Redirect to a path of this site. Without `SITE_URL` the `Location` stays relative: the browser resolves it
 * against the address it asked for itself, which is right behind any proxy and on localhost.
 * Cookies set through `cookies()` during the request are added to this response by Next.js.
 */
export function siteRedirect(path: string): NextResponse {
  const base = configuredOrigin(process.env.SITE_URL) ?? '';
  return new NextResponse(null, { status: 307, headers: { location: `${base}${safeNextPath(path)}` } });
}
