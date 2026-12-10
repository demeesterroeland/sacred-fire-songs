# Full Playwright suite in CI — Chore 10.1.14 (#797)
# Version: 1.1 | Date: Dec 9, 2026
# Changelog: 1.0 (Dec 6, 2026) first version: the full suite runs against a local Supabase stack, sharded; pull requests keep @smoke.
#            1.1 (Dec 9, 2026) #933: the full suite runs on push to main instead of on every push to develop.
#
# Tags: @story-10.1.14 maps the scenario to the chore; @ci-contract parses .github/workflows/e2e.yml (Cucumber profiles "ci" and "ci-gate").

Feature: Full Playwright suite in CI
  As the maintainer of Sacred Fire Songs
  I want the whole Playwright suite to run in CI without hosted secrets
  So that the tests outside the smoke set catch regressions too

  @story-10.1.14 @ci-contract
  Scenario: The full suite runs without hosted secrets
    Given the workflow "e2e.yml"
    Then a job runs "playwright test" without "--grep @smoke" on schedule and on workflow_dispatch
    And a push to "develop" starts no run of this workflow
    # #944: the pull request into main already ran the whole suite on the same tree.
    And a push to "main" starts no run of this workflow
    And that job starts a local Supabase stack and reads no deployment or hosted-database secret

  @story-10.1.14 @ci-contract
  Scenario: The full suite is sharded and its reports are merged
    Given the full E2E job
    Then it runs as a matrix of shards with "--shard"
    And a later job merges the shard reports into one uploaded report

  @story-10.1.14 @ci-contract
  Scenario: Pull requests keep the fast smoke set
    Given a pull request into develop
    Then only the "@smoke" tests run
