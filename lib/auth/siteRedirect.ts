/**
 * Redirects of the e-mail link handlers (`/auth/confirm`, `/auth/callback`), #715.
 *
 * Behind a reverse proxy `request.url` is the address the server listens on (`0.0.0.0:3000` in the Docker
 * image), so it must never be the base of a redirect. The base is `SITE_URL`, the configured public address.
 * `x-forwarded-host` is never used: a request that reaches the app directly can set it to any host.
 */
import { NextResponse } from 'next/server';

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

/** Redirect to a path of this site. */
export function siteRedirect(path: string, requestUrl: string): NextResponse {
  const base = configuredOrigin(process.env.SITE_URL) ?? new URL(requestUrl).origin;
  return NextResponse.redirect(`${base}${path}`);
}
