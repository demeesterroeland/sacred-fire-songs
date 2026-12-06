---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
§6.6 (#784): new story table rows and progress bullets come from `docs/logbook/stories.d/` fragments, folded in by `npm run docs:release`; `develop2main.sh` waits for them and the docs guard warns about rows or bullets added by hand.
