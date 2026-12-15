/**
 * Leave the page with a full document load (Story 3.6.10, #719).
 *
 * While a person must still choose a new password, the proxy answers every page request with a redirect to
 * the password page, and the client router can cache that redirect as the route for `/`, `/songs` and so on.
 * After the change `router.push` would reuse it and keep the person on the form. A document load starts with
 * an empty router cache.
 * Browser only: call it from an event handler.
 */
export function hardNavigate(href: string): void {
  window.location.assign(href);
}
