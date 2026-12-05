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

/** Name of the session cookie (also `.0`, `.1` ... chunks); see `cookieOptions.name` in the proxy. */
export const AUTH_COOKIE_NAME = 'sb-auth-token';

/** True for the session cookie and its chunks, so the proxy can clear a banned user's session. */
export function isAuthCookieName(name: string): boolean {
  return name === AUTH_COOKIE_NAME || name.startsWith(`${AUTH_COOKIE_NAME}.`);
}

export function isAccountSuspendedError(error: unknown): boolean {
  return !!error && typeof error === 'object' && (error as { code?: unknown }).code === USER_BANNED_CODE;
}
