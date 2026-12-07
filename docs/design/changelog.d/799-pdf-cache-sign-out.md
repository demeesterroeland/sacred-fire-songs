---
file: docs/design/application-analysis&design.md
date: 2026-12-07
---
Chore 10.1.16 (#799): the cached playlist PDFs (#304) are now also cleared on the `SIGNED_OUT` event, so "Sign out everywhere" and a session that ends while the app is open no longer leave them on the device. Sign-out waits at most two seconds for it.
