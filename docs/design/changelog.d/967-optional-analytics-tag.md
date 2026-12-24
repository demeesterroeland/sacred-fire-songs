---
file: docs/design/application-analysis&design.md
date: 2026-12-24
---
Issue #967: new §6.23, an optional analytics script that is off unless the operator sets `ANALYTICS_SCRIPT_URL` (server variables `ANALYTICS_SITE_ID`, `ANALYTICS_SITE_ATTR`, read on each request). One deferred, cookieless script for guests only: none for signed-in visitors, while a session cookie is sent, on `/auth/*` and `/admin/*`, or when `DNT` or `Sec-GPC` is sent (the sign-in form now leaves with a full page load so a loaded script does not outlive the sign-in), and the tag asks the tool to leave out query strings and fragments. The service worker never touches analytics requests (§6.2), the app sets no CSP, and §6.17 notes that the privacy text does not mention the tag.
