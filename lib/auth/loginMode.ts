import { readCookie } from '@/lib/i18n';

export type LoginMode = 'magic-link' | 'password';

export const DEFAULT_LOGIN_MODE: LoginMode = 'magic-link';
export const LOGIN_MODE_COOKIE = 'sfs_login_mode';
const LOGIN_MODE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // one year

/** Resolves a raw cookie value onto a valid sign-in mode, defaulting to Magic Link. */
export function resolveLoginMode(value: string | null | undefined): LoginMode {
  return value === 'password' ? 'password' : DEFAULT_LOGIN_MODE;
}

/** Reads `sfs_login_mode` from a `Cookie` header or `document.cookie` string. */
export function readLoginModeCookie(cookieString: string): LoginMode {
  return resolveLoginMode(readCookie(cookieString, LOGIN_MODE_COOKIE));
}

/** Formats a year-long cookie string for the user's chosen sign-in mode. */
export function serializeLoginModeCookie(mode: LoginMode): string {
  return `${LOGIN_MODE_COOKIE}=${mode}; Path=/; Max-Age=${LOGIN_MODE_COOKIE_MAX_AGE}; SameSite=Lax`;
}
