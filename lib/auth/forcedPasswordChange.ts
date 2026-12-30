/**
 * Forced password change after a one-time password (Story 3.6.10, #719).
 *
 * An admin hands out a one-time password (create user, regenerate one) and in the same auth call sets
 * `app_metadata.must_change_password = true`. `app_metadata` can only be written with the secret key;
 * `user_metadata` is editable by the user and is never read here. While the flag is true the proxy
 * lets the person reach only the "Choose a new password" page, the endpoint behind it, sign-out and the
 * e-mail link handlers (`forcedPasswordDecision`). Only trusted server code clears the flag, in the
 * same admin call that sets the new password (`lib/auth/changePassword.ts`).
 *
 * This is a gate for the app, not a data-access barrier: the person owns the account and the auth
 * server stays directly reachable with their token. Row-level security remains the source of truth.
 */

import { PASSWORD_CHANGE_REQUIRED_NOTICE } from '@/lib/auth/notice';

/** The `app_metadata` key. Written by admin code with the secret key only. */
export const MUST_CHANGE_PASSWORD_KEY = 'must_change_password';

/** The "Choose a new password" page. Also where an e-mail reset link lands. */
export const FORCED_PASSWORD_PATH = '/auth/update-password';

/** The POST endpoint behind that page (`app/auth/update-password/submit/route.ts`). */
export const CHANGE_PASSWORD_ENDPOINT = `${FORCED_PASSWORD_PATH}/submit`;

/** True only for the strict boolean `true` in `app_metadata`, as returned fresh by `auth.getUser()`. */
export function mustChangePassword(user: { app_metadata?: Record<string, unknown> | null } | null | undefined): boolean {
  return user?.app_metadata?.[MUST_CHANGE_PASSWORD_KEY] === true;
}

export type ForcedPasswordDecision =
  | { kind: 'allow' }
  | { kind: 'redirect'; href: string }
  | { kind: 'deny' };

const SUPABASE_API_PREFIX = '/supabase-api/';

/** Exact `METHOD path` pairs a flagged person may still use. No prefixes: look-alike paths stay blocked. */
const ALLOWED_REQUESTS: ReadonlySet<string> = new Set([
  `GET ${FORCED_PASSWORD_PATH}`,
  `HEAD ${FORCED_PASSWORD_PATH}`,
  `POST ${CHANGE_PASSWORD_ENDPOINT}`,
  // E-mail links (reset password) establish a session and send the person on to the password page.
  'GET /auth/confirm',
  'GET /auth/callback',
  'GET /auth/error',
  // The same-origin Supabase API: sign-out, token refresh and reading the user, nothing else. Data and
  // `PUT /auth/v1/user` (a password change that would not clear the flag) stay out of reach.
  'POST /supabase-api/auth/v1/logout',
  'POST /supabase-api/auth/v1/token',
  'GET /supabase-api/auth/v1/user',
  // E-mail links (reset password, magic link) open this through the proxy when the auth server's public address is the app (#623).
  'GET /supabase-api/auth/v1/verify',
]);

function withoutTrailingSlash(pathname: string): string {
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

/** `next=` target for the password page: the page the person wanted, minus Next.js' `_rsc` cache-buster. */
function wantedPage(pathname: string, search: string): string {
  const params = new URLSearchParams(search.replace(/^\?/, ''));
  params.delete('_rsc');
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/** `message` only lets the page explain why the person is there; access never depends on it. */
function passwordPageHref(next: string | null): string {
  const page = `${FORCED_PASSWORD_PATH}?message=${PASSWORD_CHANGE_REQUIRED_NOTICE}`;
  return next && next !== '/' ? `${page}&next=${encodeURIComponent(next)}` : page;
}

/**
 * What the proxy does with a request of a person who must still choose a new password.
 * Page navigations (GET/HEAD) go to the password page; everything else that is not allowed is refused
 * (server actions and API calls must not work either, and a redirect would only make them fail oddly).
 */
export function forcedPasswordDecision(request: { method: string; pathname: string; search?: string }): ForcedPasswordDecision {
  const method = request.method.toUpperCase();
  const pathname = withoutTrailingSlash(request.pathname);
  const isRead = method === 'GET' || method === 'HEAD';

  // The password page explains why the person is there and offers sign-out, driven by `message=`. A reset
  // link or a typed address has none: add it (one hop, the target below is allowed).
  if (isRead && pathname === FORCED_PASSWORD_PATH) {
    const params = new URLSearchParams((request.search ?? '').replace(/^\?/, ''));
    if (params.get('message') !== PASSWORD_CHANGE_REQUIRED_NOTICE) {
      const next = params.get('next');
      return { kind: 'redirect', href: passwordPageHref(next) };
    }
  }

  if (ALLOWED_REQUESTS.has(`${method} ${pathname}`)) return { kind: 'allow' };

  const isNavigation = isRead && !pathname.startsWith(SUPABASE_API_PREFIX);
  if (!isNavigation) return { kind: 'deny' };

  const wanted = wantedPage(pathname, request.search ?? '');
  return { kind: 'redirect', href: passwordPageHref(wanted) };
}
