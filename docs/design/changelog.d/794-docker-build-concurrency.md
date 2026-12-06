---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
§6.6 (#794): image builds in `docker.yml` run one at a time per ref; a newer `develop` push cancels the older build so `:develop` never ends on an older commit, while `main`, release tags and manual (`workflow_dispatch`) builds queue and are never cancelled.
