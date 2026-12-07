/**
 * The "finish registration" step (name; for invited people also a password), #845.
 *
 * `next` is untrusted input everywhere here: only a same-site path survives (`safeNextPath`), and a person
 * who has just registered is never sent on to an admin page.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { safeNextPath } from '@/lib/auth/safeNext';
import { FORCED_PASSWORD_PATH } from '@/lib/auth/forcedPasswordChange';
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

/** The address a sign-in passes on its way to `next` (`app/auth/continue/page.tsx`). */
export function continueHref(next: string | null | undefined): string {
  const safe = safeNextPath(next);
  return safe === '/' ? CONTINUE_PATH : `${CONTINUE_PATH}?next=${encodeURIComponent(safe)}`;
}

/** Pages an e-mail link opens directly: choosing a password comes first, and the name step is itself. */
const OPENED_DIRECTLY = [FORCED_PASSWORD_PATH, FINISH_REGISTRATION_PATH];

/** Where an e-mail link that signed the person in goes: through the name check, except for the pages above. */
export function emailSignInPath(next: string): string {
  const pathname = new URL(next, 'http://x.invalid').pathname;
  return OPENED_DIRECTLY.includes(pathname) ? safeNextPath(next) : continueHref(next);
}

/** Where to go once the name is saved: the page the person came from, else the home page. */
export function afterRegistrationPath(next: string | null | undefined): string {
  const safe = safeNextPath(next);
  const pathname = resolvedPathname(safe);
  // Admin pages are closed to a new member; the two steps themselves would send the person in a circle.
  return isProtectedPath(pathname) || isRegistrationStep(pathname) ? '/' : safe;
}

/**
 * `?asked=sign-in` marks the name step reached by signing in, as opposed to a sign-up or invitation link. The
 * step then only says that the name is missing: an existing member has just verified nothing. Wording only.
 */
export const ASKED_PARAM = 'asked';
export const ASKED_AT_SIGN_IN = 'sign-in';

/** The address of the name step, carrying the page to return to when it is not the home page. */
export function finishRegistrationHref(next: string | null | undefined, asked?: typeof ASKED_AT_SIGN_IN): string {
  const after = afterRegistrationPath(next);
  const query = [
    asked ? `${ASKED_PARAM}=${asked}` : null,
    after === '/' ? null : `next=${encodeURIComponent(after)}`,
  ].filter(Boolean);
  return query.length ? `${FINISH_REGISTRATION_PATH}?${query.join('&')}` : FINISH_REGISTRATION_PATH;
}

/**
 * The page a sign-in is heading for: same-site only, and never the decision step itself (a circle). When the
 * step is named as the return page (a forced password change that ended signed out), the page it carried is
 * taken, validated like any other. Admin pages stay: an admin signing in goes where they were going.
 */
function signInNextPath(next: string | null | undefined): string {
  let target = safeNextPath(next);
  // Bounded: a step nested deeper than the app ever builds it goes home.
  for (let depth = 0; depth < 3; depth += 1) {
    const pathname = resolvedPathname(target);
    if (pathname !== CONTINUE_PATH && !pathname.startsWith(`${CONTINUE_PATH}/`)) return target;
    target = safeNextPath(new URL(target, 'http://localhost').searchParams.get('next'));
  }
  return '/';
}

/**
 * Where a person goes right after signing in (#845): a member without a name is asked for it, everyone else goes
 * on. This is a one-time hop, not a gate: whatever cannot be established (no session, no profile, an error) lets
 * the person through, so nobody can be locked out or caught in a loop.
 */
export async function signInDestination(supabase: Pick<SupabaseClient, 'auth' | 'from'>, next: string | null | undefined): Promise<string> {
  const target = signInNextPath(next);
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return target;
    const { data: profile, error } = await supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle();
    if (error || !profile || profile.full_name?.trim()) return target;
    return finishRegistrationHref(target, ASKED_AT_SIGN_IN);
  } catch {
    return target;
  }
}
