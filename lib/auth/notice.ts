import type { TranslationKey } from '@/messages/en';
import { errorKeyForCode, isKnownErrorCode } from '@/lib/errors/errorCode';

/**
 * What the auth pages show for a value that came with the address (`?message=`, `?reason=`) or from a provider error.
 * Only codes this app knows map to a translated sentence; every other value gives the default text. The text of an
 * address or of a provider answer is never printed.
 */
const NOTICE_KEYS: Readonly<Record<string, TranslationKey>> = {
  login_required: 'auth.notice.loginRequired',
  account_suspended: 'auth.notice.accountSuspended',
  account_deletion: 'auth.notice.accountDeletion',
  password_change_required: 'auth.notice.passwordChangeRequired',
};

/** The `message` parameter sent by the redirect to sign-in. */
export const LOGIN_REQUIRED_NOTICE = 'login_required';

/** The `message` parameter sent when the proxy signs out a suspended account (Story 3.6.3, #276). */
export const ACCOUNT_SUSPENDED_NOTICE = 'account_suspended';

/** The `message` parameter after a member asked to delete their own account (Story 3.6.14, #912). */
export const ACCOUNT_DELETION_NOTICE = 'account_deletion';

/** The `message` parameter sent by the redirect to "Choose a new password" after a one-time password (Story 3.6.10, #719). */
export const PASSWORD_CHANGE_REQUIRED_NOTICE = 'password_change_required';

/** Null without a parameter; the sentence of a known code; the default text for anything else. */
export function authNoticeKey(value: string | null | undefined): TranslationKey | null {
  if (!value) return null;
  return Object.hasOwn(NOTICE_KEYS, value) ? NOTICE_KEYS[value] : 'auth.error.default';
}

export { errorKeyForCode };

/**
 * What kind of link the error redirect comes from. Only `invite` exists: an expired invitation link says
 * to ask an administrator for a new invitation (Story 3.6.9, #714), where an expired password-reset link
 * says to request a new one. Any other value from the address is ignored.
 */
export const INVITE_FLOW = 'invite';

/** A sign-up confirmation link: its error page sends the person to sign-in first (#715). */
export const SIGNUP_FLOW = 'signup';

/** Failures of a sign-up link that say something else than "try signing in": their own sentence stays. */
const SIGNUP_OWN_SENTENCE: ReadonlySet<string> = new Set(['over_request_rate_limit', 'over_email_send_rate_limit', 'user_banned']);

/**
 * The sentence for an error page address: a known code, worded for the invitation when that link expired, and
 * for a sign-up link always with the way out (sign in first). A sign-up link that could not be exchanged says
 * the address *may* be confirmed: from a code alone the app cannot know.
 */
export function errorKeyForRedirect(code: unknown, flow: unknown): TranslationKey {
  if (code === 'otp_expired' && flow === INVITE_FLOW) return 'auth.error.inviteExpired';
  if (flow === SIGNUP_FLOW && !(typeof code === 'string' && SIGNUP_OWN_SENTENCE.has(code))) {
    return code === 'otp_expired' || code === 'flow_state_expired' ? 'auth.error.signUpLinkUsed' : 'auth.error.signUpMayBeConfirmed';
  }
  return errorKeyForCode(code);
}

/** The code of a provider error when it is one this app knows, else null (for the redirect to the error page). */
export function knownAuthCode(error: unknown): string | null {
  if (!error || typeof error !== 'object') return null;
  const code = (error as { code?: unknown }).code;
  return isKnownErrorCode(code) ? code : null;
}

/**
 * The address of the error page, with a known code when there is one, and the kind of link when it is an invitation
 * or a sign-up. A sign-up link also keeps the (already validated) page to return to after signing in.
 * The code travels as `reason`, never as `code`: the Supabase browser client treats `?code=` on any page as an
 * authorization code, sends it to the token endpoint and deletes the stored PKCE verifier (#715).
 */
export function authErrorPath(code: string | null, flow?: typeof INVITE_FLOW | typeof SIGNUP_FLOW | null, next?: string | null): string {
  const params = new URLSearchParams();
  if (code) params.set('reason', code);
  if (flow === SIGNUP_FLOW || (flow === INVITE_FLOW && code)) params.set('flow', flow);
  if (flow === SIGNUP_FLOW && next && next !== '/') params.set('next', next);
  const query = params.toString();
  return query ? `/auth/error?${query}` : '/auth/error';
}

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

/** An email address taken from the address bar, or an empty string. */
export function safeEmailParam(value: string | null | undefined): string {
  const v = (value ?? '').trim();
  return v.length <= 254 && EMAIL.test(v) ? v : '';
}
