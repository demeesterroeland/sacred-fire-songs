/**
 * Where `/auth/confirm` sends the user after a successful e-mail link when the link carries no
 * `next=`: recovery -> choose a new password; signup and invite -> finish the profile
 * (an invited user also chooses a password there); everything else -> home.
 */
export function defaultNextForOtpType(type: string | null | undefined): string {
  if (type === 'recovery') return '/auth/update-password';
  if (type === 'signup' || type === 'invite') return '/auth/finish-registration';
  return '/';
}
