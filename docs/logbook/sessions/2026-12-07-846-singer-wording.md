# Story 4.6.9, #846: plain wording for the singer of a recording

## Tasks

- [x] BDD scenarios and Vitest tests first, red then green per behaviour
- [x] New copy in all 8 locales (values only; keys and code names unchanged)
- [x] A linked take never shows "Singer has no account"
- [x] Playwright specs, take sheet mockup, manual, design document
- [x] Review fixes of #851: French save texts, story document
- [ ] Native speaker check, mainly Quechua
- [ ] Owner decision on the known limit of the new label
- [ ] Owner review and merge

## Walkthrough

The owner chose the English texts. The other languages got plain sentences of their own. A guard test fails when "attribution" (or the old technical word of another language, on the singer's screens) comes back.

"Singer has no account" replaces "Singer not linked". It is true for a typed name without an address and for an address that was looked up and has no confirmed account. It was not true for a linked take whose profile read failed, which is fixed. It can still be untrue when the address was never looked up: over the daily limit, without the secret-key client, after a failed lookup, or for a take saved before linking existed. A name typed without an address is never checked, so the label stays when that person is or becomes a member. It reveals nothing new: the owner already sees whether a take got linked.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **UX copy (Story 4.6.9, #846)**: analysis of the status label, tests, 8-locale copy, docs. (estimate) | 1.5 |
