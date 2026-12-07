/**
 * The "finish registration" step (name; for invited people also a password), #845.
 *
 * `next` is untrusted input everywhere here: only a same-site path survives (`safeNextPath`), and a person
 * who has just registered is never sent on to an admin page.
 */
import { safeNextPath } from '@/lib/auth/safeNext';
import { isProtectedPath } from '@/lib/supabase/routeAccess';

export const FINISH_REGISTRATION_PATH = '/auth/finish-registration';
export const CONTINUE_PATH = '/auth/continue';

/** The path of an address with percent-encoding and dot segments resolved, as the router may read it. */
function resolvedPathname(path: string): string {
  let pathname = new URL(path, 'http://x.invalid').pathname;
  for (let i = 0; i < 3; i += 1) {
    let decoded: string;
    try {
      decoded = new URL(decodeURIComponent(pathname).replace(/^\/+/, '/'), 'http://x.invalid').pathname;
    } catch {
      break;
    }
    if (decoded === pathname) break;
    pathname = decoded;
  }
  return pathname;
}

const isRegistrationStep = (pathname: string) =>
  [FINISH_REGISTRATION_PATH, CONTINUE_PATH].some((step) => pathname === step || pathname.startsWith(`${step}/`));

/** Where to go once the name is saved: the page the person came from, else the home page. */
export function afterRegistrationPath(next: string | null | undefined): string {
  const safe = safeNextPath(next);
  const pathname = resolvedPathname(safe);
  // Admin pages are closed to a new member; the two steps themselves would send the person in a circle.
  return isProtectedPath(pathname) || isRegistrationStep(pathname) ? '/' : safe;
}

/** The address of the name step, carrying the page to return to when it is not the home page. */
export function finishRegistrationHref(next: string | null | undefined): string {
  const after = afterRegistrationPath(next);
  return after === '/' ? FINISH_REGISTRATION_PATH : `${FINISH_REGISTRATION_PATH}?next=${encodeURIComponent(after)}`;
}
