import type { SupabaseClient } from '@supabase/supabase-js';
import { MUST_CHANGE_PASSWORD_KEY, mustChangePassword } from '@/lib/auth/forcedPasswordChange';
import { PASSWORD_SET_FLAG } from '@/lib/auth/invitePassword';

/**
 * The person chooses a new password (Story 3.6.10, #719). Behind `POST /auth/update-password/submit`,
 * used by the "Choose a new password" page for both a forced change after a one-time password and the
 * reset by e-mail.
 *
 * Pure of Next.js: the signed-in user, the user's own auth client, the secret-key client and the
 * "is this the current password?" probe are passed in, so the rules run in unit tests.
 *
 * - The caller is the signed-in user, verified by the auth server (`getUser`), never a user id from the request.
 * - Flagged person: the new password and the cleared flag go in ONE admin call. There is no state with a
 *   new password and a flag that is still set (or the other way round), so there is no partial failure to
 *   recover from: when the call fails nothing changed and the same request can simply be sent again.
 *   The flag can therefore not be cleared without a new password.
 * - The auth server accepts a "new" password that equals the old one when an admin sets it (the person's
 *   own `updateUser` would refuse it), so `passwordMatchesCurrent` rejects the one-time password first.
 * - An admin password change ends the person's sessions, so the person is signed in again with the new
 *   password through `userAuth` (which sets the session cookies). If that step fails the change is still
 *   done and the person signs in with the new password: `signedIn: false`.
 * - Everybody else changes the password with their own `updateUser`, as before.
 * - The same call records `password_set` (`user_metadata`, merged by the auth server), so the name step does
 *   not ask an invited person for a password again. One call: a refused password records nothing.
 */
export type ChangePasswordError =
  | 'unauthenticated'
  | 'invalid'
  | 'tooLong'
  | 'samePassword'
  | 'weakPassword'
  | 'rateLimited'
  | 'accountSuspended'
  | 'notConfigured'
  | 'unavailable'
  | 'failed';

export type ChangePasswordResult =
  | { ok: true; forced: boolean; signedIn: boolean }
  | { ok: false; error: ChangePasswordError };

type AuthError = { code?: string; message?: string } | null;

/** What the probe found out about a password: it is the current one, it is not, or it could not tell. */
export type PasswordProbe = { kind: 'same' } | { kind: 'different' } | { kind: 'error'; code?: string };

const RATE_LIMIT_CODES: ReadonlySet<string> = new Set(['over_request_rate_limit', 'over_email_send_rate_limit']);
const SESSION_CODES: ReadonlySet<string> = new Set(['session_not_found', 'bad_jwt', 'not_authenticated']);

/** A known auth error code becomes the answer the page has a sentence for; anything else is `fallback`. */
function fromAuthCode(code: string | undefined, fallback: ChangePasswordError): ChangePasswordError {
  if (code === 'same_password') return 'samePassword';
  if (code === 'weak_password') return 'weakPassword';
  if (code === 'user_banned') return 'accountSuspended';
  if (code && RATE_LIMIT_CODES.has(code)) return 'rateLimited';
  if (code && SESSION_CODES.has(code)) return 'unauthenticated';
  return fallback;
}

export interface ChangePasswordDeps {
  /** The signed-in user as the auth server sees them now (fresh `app_metadata`); null when signed out. */
  getUser: () => Promise<{ id: string; email?: string | null; app_metadata?: Record<string, unknown> | null } | null>;
  /** The person's own client (session cookies). */
  userAuth: {
    updateUser: (attrs: { password: string; data: Record<string, unknown> }) => Promise<{ error: AuthError }>;
    signInWithPassword: (credentials: { email: string; password: string }) => Promise<{ error: AuthError }>;
  };
  /** Client with the secret key; null when `SUPABASE_SECRET_KEY` is not set. */
  admin: Pick<SupabaseClient, 'auth'> | null;
  /**
   * Is `email` + `password` the person's current password (a sign-in on a throwaway client)? Only a refused
   * sign-in (`invalid_credentials`) is `different`; any other answer is `error`, which stops the change.
   */
  passwordMatchesCurrent: (email: string, password: string) => Promise<PasswordProbe>;
}

/** The auth server hashes at most 72 BYTES of a password (bcrypt) and refuses more. */
const MAX_PASSWORD_BYTES = 72;

export async function changePassword(deps: ChangePasswordDeps, input: unknown): Promise<ChangePasswordResult> {
  const user = await deps.getUser();
  if (!user) return { ok: false, error: 'unauthenticated' };
  if (typeof input !== 'string' || input.length === 0) return { ok: false, error: 'invalid' };
  if (Buffer.byteLength(input, 'utf8') > MAX_PASSWORD_BYTES) return { ok: false, error: 'tooLong' };
  const password = input;

  if (!mustChangePassword(user)) {
    const { error } = await deps.userAuth.updateUser({ password, data: { [PASSWORD_SET_FLAG]: true } });
    if (error) return { ok: false, error: fromAuthCode(error.code, 'failed') };
    return { ok: true, forced: false, signedIn: true };
  }

  const admin = deps.admin;
  if (!admin) return { ok: false, error: 'notConfigured' };
  const email = user.email;
  if (!email) return { ok: false, error: 'failed' };

  // Fail closed: the admin call below accepts the one-time password itself, so every answer other than
  // "different" (rate limit, server error, timeout) must leave everything as it was.
  let probe: PasswordProbe;
  try {
    probe = await deps.passwordMatchesCurrent(email, password);
  } catch (err) {
    console.error('[changePassword] password probe threw', err);
    return { ok: false, error: 'unavailable' };
  }
  if (probe.kind === 'same') return { ok: false, error: 'samePassword' };
  if (probe.kind === 'error') {
    console.error('[changePassword] password probe could not tell', probe.code);
    return { ok: false, error: fromAuthCode(probe.code, 'unavailable') };
  }

  try {
    // `null` removes the key (the auth server merges `app_metadata` and drops keys set to null).
    const { error } = await admin.auth.admin.updateUserById(user.id, {
      password,
      app_metadata: { [MUST_CHANGE_PASSWORD_KEY]: null },
      user_metadata: { [PASSWORD_SET_FLAG]: true },
    });
    if (error) {
      const mapped = fromAuthCode(error.code, 'failed');
      if (mapped === 'failed') console.error('[changePassword] admin password change failed', error);
      return { ok: false, error: mapped };
    }
  } catch (err) {
    console.error('[changePassword] admin password change threw', err);
    return { ok: false, error: 'failed' };
  }

  const { error: signInError } = await deps.userAuth.signInWithPassword({ email, password });
  if (signInError) console.error('[changePassword] signing in again failed', signInError);
  return { ok: true, forced: true, signedIn: !signInError };
}
