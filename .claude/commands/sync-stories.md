Sync the epic & user stories document with GitHub Issues (bidirectional).

A status change of a story that is already in the document stays in place. Never add a new story table row or progress bullet by hand: write `docs/logbook/stories.d/<issue>-<slug>.md` (format in `docs/logbook/stories.d/README.md`); `npm run docs:release` folds it in, so the row of a pending story is not in the document yet.

## Steps

### 1. Pull GitHub → MD

Run the from-GH script to update status markers in the MD based on closed issues:

```bash
node scripts/cicd/sync-stories-from-gh.mjs
```

Report what changed.

### 2. Push MD → GitHub

Push any differences from the MD to GitHub (creates, closes, reopens, or updates issues):

```bash
node scripts/cicd/sync-stories-to-gh.mjs "$(pwd)/docs/logbook/epic&user stories.md"
```

### 3. Report summary

Show the user:
- How many stories were marked [Implemented] in the MD
- How many GitHub issues were created, closed, reopened, or updated

$ARGUMENTS
