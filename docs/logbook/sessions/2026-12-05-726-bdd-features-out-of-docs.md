# Chore 10.1.6, #726: move executable Gherkin features out of docs

## Tasks

- [x] Add and run the failing layout contract test
- [x] Move feature files from docs/testing to testing/bdd/features with git mv
- [x] Update cucumber profiles to one shared feature glob
- [x] Update code, test, and documentation references
- [ ] Push and open the PR

## Walkthrough

Moved the executable Gherkin feature files into testing/bdd/features, configured every cucumber.json profile with the same testing/bdd/features/**/*.feature glob, and preserved profile-specific scenario selection through tags. Updated layout guards and code/test references to the new feature location.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-05 | **Chore/Testing (Chore 10.1.6, #726)**: layout contract, feature move, Cucumber glob migration, verification, and PR handoff. | 2.0 |
