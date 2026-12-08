/**
 * Web addresses in MCP answers (Story 8.1.5, #711), so a person can open what their assistant found.
 */

/**
 * The origin of the links: `SITE_URL`, or without it the address the client asked. A client that sends
 * another `Host` only changes the links in its own answers.
 */
export function linkOrigin(request: Request, siteOrigin: string | null | undefined): string {
  if (siteOrigin) return siteOrigin;
  const url = new URL(request.url);
  const host = request.headers.get('host') ?? url.host;
  const forwarded = request.headers.get('x-forwarded-proto')?.split(',')[0].trim();
  const protocol = forwarded === 'https' ? 'https:' : url.protocol;
  const address = `${protocol}//${host}`;
  return URL.canParse(address) ? new URL(address).origin : url.origin;
}

/** The absolute address of a page of this site. */
export const webLink = (siteOrigin: string, path: string): string => `${siteOrigin}${path}`;
