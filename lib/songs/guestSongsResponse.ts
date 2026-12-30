import { hasAuthCookie } from '@/lib/auth/suspendedAccount';

/** Browser and CDN windows stay short: the server cache (5 minutes) saves the database, an edit must show soon. */
const SHARED_CACHE_CONTROL = 'public, max-age=30, s-maxage=60, stale-while-revalidate=60';

/**
 * JSON answer of the guest song routes (#962). The body is the same for everyone, so browsers and a CDN may keep it for
 * a short while (an edit shows within about two minutes there; on the server at once). A request that carries a session is the exception: the proxy may add a refreshed session cookie to
 * the answer, which no shared cache may keep and hand to someone else.
 */
export function guestJson(request: Request, body: unknown): Response {
  const shared = !hasAuthCookie(request.headers.get('cookie') ?? '');
  return Response.json(body, {
    headers: {
      'Cache-Control': shared ? SHARED_CACHE_CONTROL : 'private, no-store',
    },
  });
}

/** The answer when the cache cannot be filled: never cached anywhere. */
export function guestError(label: string, error: unknown): Response {
  console.error(`${label}:`, error);
  return Response.json({ error: 'unavailable' }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
}
