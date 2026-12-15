---
file: docs/design/application-analysis&design.md
date: 2026-12-15
---
Issue #950: links no longer prefetch (`AppLink`); the service worker shows the fallback page when the server refuses a navigation (403, 429, 5xx) or cannot be reached; `error.tsx` and `global-error.tsx` added.
