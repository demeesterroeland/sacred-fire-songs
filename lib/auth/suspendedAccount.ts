/**
 * Is the signed-in user's account suspended? (Story 3.6.3, #276)
 *
 * Suspending bans the user in Supabase Auth, so the Auth server answers `getUser()` for their old
 * access token with the error code `user_banned` (HTTP 403). The proxy turns that answer into a
 * sign-out and a redirect to the sign-in page with a notice, instead of treating the person as a
 * guest with a broken session. No extra database request per page.
 */
import { ACCOUNT_SUSPENDED_NOTICE } from '@/lib/auth/notice';

export const USER_BANNED_CODE = 'user_banned';

/** Where the proxy sends a suspended user: sign-in, with the reason as a notice code. */
export const ACCOUNT_SUSPENDED_PATH = '/auth/login';
export const ACCOUNT_SUSPENDED_HREF = `${ACCOUNT_SUSPENDED_PATH}?message=${ACCOUNT_SUSPENDED_NOTICE}`;

/** Pages a blocked person can open: sign-in, and where they keep the account they asked to delete (#912). */
const OPEN_TO_BLOCKED: readonly string[] = [ACCOUNT_SUSPENDED_PATH, '/auth/keep-account'];

export function isOpenToBlockedAccount(pathname: string): boolean {
  return OPEN_TO_BLOCKED.includes(pathname);
}

/** Name of the session cookie (also `.0`, `.1` ... chunks); see `cookieOptions.name` in the proxy. */
export const AUTH_COOKIE_NAME = 'sb-auth-token';

/** True for the session cookie and its chunks, so the proxy can clear a banned user's session. */
export function isAuthCookieName(name: string): boolean {
  return name === AUTH_COOKIE_NAME || name.startsWith(`${AUTH_COOKIE_NAME}.`);
}

/**
 * True while a `document.cookie` string still holds the session (#785). The proxy clears these
 * cookies for a suspended user; the browser notices that without a request to the Auth server.
 * Readable from script because `@supabase/ssr` writes them with `httpOnly: false` (its browser client
 * keeps the session in `document.cookie`, and neither our server client nor the proxy overrides that).
 */
export function hasAuthCookie(cookies: string): boolean {
  return cookies.split(';').some((pair) => {
    const [name, ...value] = pair.trim().split('=');
    return isAuthCookieName(name) && value.join('=') !== '';
  });
}

export function isAccountSuspendedError(error: unknown): boolean {
  return !!error && typeof error === 'object' && (error as { code?: unknown }).code === USER_BANNED_CODE;
}
