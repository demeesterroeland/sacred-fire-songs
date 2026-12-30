# Issue #950: less prefetching, and no blank screen when a request is refused

## Tasks

- [x] Links no longer prefetch: one `AppLink`, ESLint forbids `next/link` elsewhere
- [x] Service worker shows the fallback page on 403, 429, 5xx and an unreachable server, in 8 locales
- [x] `error.tsx` and `global-error.tsx`
- [ ] Owner review and merge

## Walkthrough

Next.js prefetched every link in view, two `?_rsc` requests each; a songbook page alone sent 30 before any click, enough for the server's crawler protection to block a visitor. All links now go through `components/ui/app-link.tsx` with prefetching off. The pages are dynamic, so nothing but the route and loading shell was prefetched.

A refused navigation was a blank screen: the service worker answered only while offline. It now passes the server's answer on, except a refusal, and shows the same fallback page with other texts and no automatic reload.

Red and green commits per behaviour. Local full Playwright run: the failures (mostly recording uploads, `42P10` from the local storage service) also occur on `origin/develop`; the one-offs pass on a rerun.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-15 | **Fix (#950)**: no prefetching, fallback page for refused navigations, error boundaries. (estimate) | 1.5 |
