---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Bug #785: §6.7 replaces the `initialUser` prop sync of #777 (never triggered on a soft navigation) with `useServerSessionGuard`: on pathname change, focus and visibility change the header checks for the `sb-auth-token` cookie and, when it is gone, signs out locally and refreshes the route.
