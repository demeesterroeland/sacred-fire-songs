# Chore 10.1.9, #729: BDD domain layout

## Tasks

- [x] Recorded baseline Cucumber scenario counts for every verification profile
- [x] Added the BDD capability layout contract and committed its red state
- [x] Moved features and step definitions into product capability folders
- [x] Updated nested imports and living documentation path references
- [ ] Run full verification and open the pull request

## Walkthrough

Grouped executable Gherkin under `testing/bdd/features/<domain>/` and step definitions under `testing/bdd/steps/<domain>/`. Release and review-round prefixes were removed from filenames, and moved modules now use domain-relative and repository-root imports. Preserved scenario tags and profile discovery; the unit profile remained at 677 scenarios.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore/BDD domain layout (#729)**: baseline counts, red contract, capability moves, import fixes, docs, and verification | 4.0 |
