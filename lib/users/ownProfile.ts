/** The public profile page of an account: the account menu and the bell link a person to their own. */
export function ownProfileHref(userId: string): string {
  return `/users/${userId}`;
}
