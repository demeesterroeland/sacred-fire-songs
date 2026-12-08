/**
 * Leave the page with a full document load (Story 3.6.10, #719).
 *
 * In a production build the sidebar and bottom-bar links prefetch while a person must still choose a new
 * password; the proxy answers each prefetch with a redirect to the password page and the client router
 * caches that redirect as the route for `/`, `/songs` and so on. After the change `router.push` would
 * reuse it and keep the person on the form. A document load starts with an empty router cache.
 * Browser only: call it from an event handler.
 */
export function hardNavigate(href: string): void {
  window.location.assign(href);
}
