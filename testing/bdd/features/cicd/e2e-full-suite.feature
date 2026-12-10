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

  # #944 (Chore 12.1.5): 02:00 UTC is 03:00 in Brussels in winter; schedules run on the default branch, develop.
  @story-12.1.5 @ci-contract
  Scenario: Nightly full suite on develop
    Given the full E2E job
    When the schedule fires at "0 2 * * *"
    Then it runs as a matrix of shards with "--shard"
    But it is skipped when the last successful nightly run tested the same develop commit
    And it runs when that cannot be determined

  # #944 (Chore 12.1.5): the whole suite is the release gate; pull requests into develop keep @smoke.
  @story-12.1.5 @ci-contract
  Scenario: A release cannot merge without the whole suite
    Given a pull request into main
    When the e2e workflow runs
    Then the required check "e2e" runs the whole suite, not only "@smoke"
    And "e2e" fails when any shard fails or is cancelled

  # #944 review S2: checks belong to a commit; a pull request retargeted from develop to main keeps its smoke-only "e2e".
  @story-12.1.5 @ci-contract
  Scenario: A pull request retargeted from develop to main cannot merge on its smoke run
    Given a pull request into main
    When the e2e workflow runs
    Then the required check "e2e-release" runs the whole suite, not only "@smoke"
    And "e2e-release" fails when any shard fails or is cancelled
    And only main requires "e2e-release", and no run but a ready pull request into main reports it

  @story-10.1.14 @story-12.1.5 @ci-contract
  Scenario: Pull requests into develop stay fast
    Given a pull request into develop
    Then only the "@smoke" tests run
