# Chore, #784: story rows and progress bullets from per-story fragment files

## Tasks

- [x] `docs/logbook/stories.d/<issue>-<slug>.md` format, parser and `scripts/docs/release-stories.mjs`, red → green per behaviour
- [x] `npm run docs:release` folds the fragments; `develop2main.sh` waits for them
- [x] Docs guard warns about a story table row or progress bullet added by hand
- [x] AGENTS.md, workflow guide, sessions README, agent commands, PR template, design doc
- [ ] CI green, owner review and merge

## Walkthrough

A new story now adds one front matter file; the release writes the row into the story table of its epic and the bullet at the end of the list of the named design section, in story-id order, with a blank line before the new bullet. Status changes of existing stories stay in place. A fragment that cannot be applied stops the release and changes nothing.

Assumptions for the owner:

- "End of the list" is the end of the section the fragment names, not the exact spot where an author would have put the bullet by hand. Existing rows and bullets are never reordered.
- Epics without a story table (for example 3.6) use a bullet-only fragment; their `**Story x.y.z: [Status]**` header block with acceptance criteria is still written in the epic document directly.
- A story gets one progress bullet from a fragment; a later change edits that line in place.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore/Docs tooling (#784)**: story fragments, release step, promotion check, docs guard and agent instructions. (estimate) | 2.0 |
