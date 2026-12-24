import { headers } from 'next/headers';
import { readAnalyticsConfig } from '@/lib/analytics/config';

/**
 * The optional, cookieless analytics script (#967). Renders nothing unless the operator set `ANALYTICS_SCRIPT_URL`
 * (see `lib/analytics/config.ts`), so the app behaves exactly as before for everyone who does not.
 *
 * - One deferred `<script src>` from the operator's own host. No inline code, no cookie, no storage written by the app.
 * - Guests only: for a signed-in visitor the tag is not rendered, so staff and members are not counted. The tag is not
 *   rendered on a request that carries `DNT: 1` or `Sec-GPC: 1` either, whatever the tool does with those.
 * - `data-exclude-search` / `data-exclude-hash` keep query strings and fragments (auth `code`, `token`, `next`, typed
 *   search text) out of the recorded URL; `data-do-not-track` makes tools that only honour it on request do so. A tool
 *   that does not know these attributes ignores them, so its own settings must strip the query string too (README).
 */
export default async function AnalyticsScript({ signedIn }: { signedIn: boolean }) {
  if (signedIn) return null;
  const config = readAnalyticsConfig();
  if (!config) return null;

  const requestHeaders = await headers();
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
