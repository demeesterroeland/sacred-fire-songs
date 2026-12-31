import { headers } from 'next/headers';
import { readAnalyticsConfig } from '@/lib/analytics/config';
import { RETURN_PATH_HEADER } from '@/lib/auth/guestGate';
import { OFFLINE_SHELL_PATH } from '@/lib/offline/shellPath';
import { hasAuthCookie } from '@/lib/auth/suspendedAccount';

/**
 * Pages that never get the tag: sign-in (a script loaded there would outlive the sign-in), administration and the
 * offline shell (stored once per device, also shown to signed-in visitors).
 */
const UNTRACKED_PREFIXES = ['/auth', '/admin', OFFLINE_SHELL_PATH];

/** `/auth/login?x=1` -> `/auth/login`; the proxy sets the header to the path plus query of the page. */
function isUntracked(returnPath: string): boolean {
  const path = returnPath.split(/[?#]/)[0];
  return UNTRACKED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/**
 * The optional, cookieless analytics script (#967). Renders nothing unless the operator set `ANALYTICS_SCRIPT_URL`
 * (see `lib/analytics/config.ts`), so the app behaves exactly as before for everyone who does not.
 *
 * - One deferred `<script src>` from the operator's own host. No inline code, no cookie, no storage written by the app.
 * - Guests only: for a signed-in visitor the tag is not rendered, so staff and members are not counted. It is not
 *   rendered while the request carries a session cookie either, so a temporary auth error cannot turn a member into a
 *   counted guest. Nor on `/auth/*` (a script loaded on the sign-in page would stay alive after a soft navigation to
 *   the member's pages; also keeps e-mail addresses in `?email=` out) or `/admin/*`, nor when the path is unknown (the
 *   proxy did not run), nor on a request that carries `DNT: 1` or `Sec-GPC: 1`, whatever the tool does with those.
 * - `data-exclude-search` / `data-exclude-hash` keep query strings and fragments (auth `code`, `token`, `next`, typed
 *   search text) out of the recorded URL; `data-do-not-track` makes tools that only honour it on request do so. A tool
 *   that does not know these attributes ignores them, so its own settings must strip the query string too (README).
 */
export default async function AnalyticsScript({ signedIn }: { signedIn: boolean }) {
  if (signedIn) return null;
  const config = readAnalyticsConfig();
  if (!config) return null;

  const requestHeaders = await headers();
  const returnPath = requestHeaders.get(RETURN_PATH_HEADER);
  if (returnPath === null || isUntracked(returnPath)) return null;
  if (hasAuthCookie(requestHeaders.get('cookie') ?? '')) return null;
  if (requestHeaders.get('dnt') === '1' || requestHeaders.get('sec-gpc') === '1') return null;

  const siteAttribute = config.siteValue ? { [config.siteAttribute]: config.siteValue } : {};
  return (
    <script
      defer
      src={config.scriptUrl}
      {...siteAttribute}
      data-exclude-search="true"
      data-exclude-hash="true"
      data-do-not-track="true"
    />
  );
}
