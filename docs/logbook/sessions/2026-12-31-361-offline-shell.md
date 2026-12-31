# Story 4.3.5, #361: service worker and offline shell

## Tasks

- [x] Spike: shell in the normal root layout, stored without cookies; Next.js keeps the address
- [x] Service worker: store the shell per build, answer with it, 5-second limit
- [x] Taps inside the app with a silent server
- [x] Checked in Chromium with a production build: offline, refused, unreachable and silent server, English and Dutch
- [ ] The real views (Story 4.3.6, #362)
- [ ] Check the 5 seconds on a real phone (Story 4.3.8, #364)

## Walkthrough

A second root layout would have meant moving every route into a route group. Instead the shell is a normal page that the worker requests without cookies; the root layout skips the session for it. Next.js takes the address from the address bar when it starts, so the stored page works at any address.

Found in the browser, not visible in unit tests: with another language than the stored page, the language provider refreshed the page without end; and Chromium lets a request wait up to 20 seconds for an unanswered one to the same address, so the stored library stayed on screen after the server was back.

Choices beyond the issue: the shell is only used when a complete library is stored (guests keep the offline page), and not for sign-in, administration and API addresses. The list of files is read from the shell itself instead of generated at build time.

Limits: a tap inside the app is watched when the page (path) changes, not for a filter on the same page. Offline with an expired access token the header can show "Sign in"; Story 4.3.6 has to use the name in the library.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-31 | **Feature/Offline (Story 4.3.5, #361)**: service worker, shell page, limit for a silent server, browser checks. (estimate) | 2.0 |
