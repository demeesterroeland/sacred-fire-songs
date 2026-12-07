---
file: docs/guides/development-workflow.md
date: 2026-12-07
---
§7: `npm run docs:release -- --dry-run` previews every step and writes nothing; before, only the last step saw the option and the others really released. Any other option after the `--` is refused. A real release first checks every step, so an invalid session file also stops it before anything is written.
