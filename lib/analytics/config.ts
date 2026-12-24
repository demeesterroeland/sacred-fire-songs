/**
 * Optional analytics script (#967). Off unless the operator sets `ANALYTICS_SCRIPT_URL`; nobody who runs or develops
 * the app needs an analytics tool.
 *
 * Server environment variables, read on each request: never `NEXT_PUBLIC_`, those are fixed at build time and the
 * public image is built once for everyone (same rule as `lib/legal/operator.ts`).
 *
 *   ANALYTICS_SCRIPT_URL  the tool's script: an absolute http(s) URL on the operator's own host, or a root-relative path
 *   ANALYTICS_SITE_ID     the value of the tool's site attribute (a site id, or the collect endpoint), optional
 *   ANALYTICS_SITE_ATTR   the attribute's name, `data-website-id` by default; `data-goatcounter` for GoatCounter
 *
 * Anything invalid turns analytics off instead of guessing.
 */
export interface AnalyticsConfig {
  scriptUrl: string;
  siteAttribute: string;
  siteValue: string | null;
}

type Env = Record<string, string | undefined>;

const DEFAULT_SITE_ATTRIBUTE = 'data-website-id';
// Only a data-* attribute: never `src`, `onload` or anything else that changes what the tag does.
const SITE_ATTRIBUTE = /^data-[a-z][a-z0-9-]*$/;
const MAX_SITE_VALUE_LENGTH = 300;

function readScriptUrl(raw: string): string | null {
  if (!raw || /[\u0000-\u001f\u007f\s"'<>`\\]/.test(raw)) return null;
  if (raw.startsWith('/')) return raw.startsWith('//') ? null : raw;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function readAnalyticsConfig(env: Env = process.env): AnalyticsConfig | null {
  const scriptUrl = readScriptUrl((env.ANALYTICS_SCRIPT_URL ?? '').trim());
  if (!scriptUrl) return null;

  const siteAttribute = (env.ANALYTICS_SITE_ATTR ?? '').trim() || DEFAULT_SITE_ATTRIBUTE;
  if (!SITE_ATTRIBUTE.test(siteAttribute)) return null;

  const siteValue = (env.ANALYTICS_SITE_ID ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
  if (siteValue.length > MAX_SITE_VALUE_LENGTH) return null;
  return { scriptUrl, siteAttribute, siteValue: siteValue || null };
}
