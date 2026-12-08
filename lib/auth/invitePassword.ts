/**
 * An invited user arrives on `/auth/finish-registration` signed in but without a password (the invite
 * e-mail promises "a link to choose a password"). The auth server marks such accounts with `invited_at`;
 * once the person has chosen a password the form records it in `user_metadata.password_set`, so the
 * fields do not come back on a second visit. Only a UI hint: setting a password needs a session anyway.
 */
export const PASSWORD_SET_FLAG = 'password_set';

export function needsInvitePassword(
  user: { invited_at?: string | null; user_metadata?: Record<string, unknown> | null } | null | undefined,
): boolean {
  if (!user?.invited_at) return false;
  return user.user_metadata?.[PASSWORD_SET_FLAG] !== true;
}

export function checkNewPassword(password: string, confirmation: string): 'empty' | 'mismatch' | null {
  if (!password) return 'empty';
  if (password !== confirmation) return 'mismatch';
  return null;
}
