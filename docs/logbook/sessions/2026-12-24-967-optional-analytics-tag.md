# Feature, #967: optional analytics script tag

## Tasks

- [x] Read the analytics settings from the server environment (`lib/analytics/config.ts`), off unless `ANALYTICS_SCRIPT_URL` is a safe URL
- [x] Render one deferred, cookieless script for guests only (`components/common/AnalyticsScript.tsx`), wired in `app/layout.tsx`
- [x] No tag for signed-in visitors, `DNT: 1` or `Sec-GPC: 1`; ask the tool to leave out query strings and fragments
- [x] Pin that the service worker leaves analytics requests alone and that the app sets no CSP
- [x] Pass the variables through `docker-compose.yml`; document them in `.env.example`, README and design document §6.23
- [ ] CI green, independent review, owner review and merge

## Walkthrough

The analytics tool itself is arranged elsewhere, so the hook is generic and tested with a fake script URL. The settings are server variables (`ANALYTICS_SCRIPT_URL`, `ANALYTICS_SITE_ID`, `ANALYTICS_SITE_ATTR`) and not `NEXT_PUBLIC_*`: those are inlined when the image is built, and the public image is built once, so an operator could not switch the tag on. The root layout already knows whether the visitor is signed in, so `AnalyticsScript` gets `signedIn` from it and renders nothing for members and admins. It also renders nothing when the request carries `DNT: 1` or `Sec-GPC: 1`. Query strings and fragments are excluded through `data-exclude-search` and `data-exclude-hash`; a tool that does not know them must be configured to drop them. The app sets no `Content-Security-Policy`, so no CSP change was needed, and `public/sw.js` answers page navigations only, so analytics requests never reach its cache; both are pinned by a test. A check in the dev server showed the tag with the variables set, none without, none with `DNT: 1`, and no CSP header. Open point for the owner: the `/privacy` text does not mention the tool.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-24 | **Feature (#967)**: optional analytics script tag, off unless configured, with tests and docs. (estimate) | 1.5 |
