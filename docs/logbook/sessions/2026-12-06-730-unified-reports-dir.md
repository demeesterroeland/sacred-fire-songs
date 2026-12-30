# Chore 10.1.10, #730: unified test reports

## Tasks

- [x] Added a red layout contract for unified report paths and CI uploads
- [x] Consolidated Playwright, Cucumber, Vitest, coverage, and performance output under `reports/`
- [x] Added always-run CI artifact uploads with 14-day retention
- [x] Updated testing documentation and design documentation
- [ ] Push the work and verify the pull request checks and reviews

## Walkthrough

Consolidated generated test evidence under the gitignored `reports/` directory and removed the obsolete scattered ignore entries. Playwright writes HTML and artifacts under `reports/playwright/`, Cucumber under `reports/cucumber/`, Vitest JUnit and coverage under `reports/vitest/` and `reports/coverage/`, and performance output under `reports/performance/`. Unit and BDD jobs in CI now upload tool-specific artifacts even after failures, and the Playwright workflow uploads its report directory with a 14-day retention.

## Time

| Date | Activity | Hours |
| ---- | -------- | ----- |
| 2026-12-06 | **Chore/Reports (#730)**: contract, configuration, workflow, documentation, and verification | 1.5 |
