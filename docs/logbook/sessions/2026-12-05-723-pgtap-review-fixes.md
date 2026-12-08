# Chore 10.1.3, #723: pgTAP RLS contracts and schema test layout

## Tasks

- [x] Add pgTAP coverage for song-link suggestion lifecycle and catalog-edit behavior
- [x] Restore fresh-install schema contracts and enforce database-test file placement
- [x] Document the pgTAP and schema-contract test layers
- [x] Verify pgTAP, Vitest, BDD CI gate, lint, typecheck, and isolation guard
- [ ] CI green, owner review and merge

## Walkthrough

Expanded runtime database coverage for suggestion limits, decline reasons, direct-link supersession, song deletion, catalog export and clearing, and service-role writes. Kept fresh-install schema parity checks alongside the pgTAP behavior tests, moved them into `testing/contracts/vitest/db/`, and added a layout guard. Updated the design document and changelog fragment. The existing red/green commit sequence remains intact; PR #759 still needs owner review and merge.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-05 | **Chore/Testing (Chore 10.1.3, #723)**: review fixes, pgTAP and schema-contract coverage, documentation, and verification. (estimate) | 3.5 |
