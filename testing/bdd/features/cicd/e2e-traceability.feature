# @e2e traceability acceptance specification (Chore 10.1.15, #798).
# Every @e2e scenario carries @scenario:<id>; the Playwright test that proves it repeats the id in its `tag`
# option. The contract lives in testing/support/e2eTraceability.ts and is pinned by
# testing/contracts/vitest/layout/e2eTraceability.test.ts.

Feature: Every @e2e scenario is proven by a Playwright test

  @story-10.1.15 @ci-contract
  Scenario: An @e2e scenario without a Playwright test fails the build
    Given a feature file with an "@e2e" scenario that no Playwright test links to
    And the scenario is not on the allowlist
    Then the traceability contract fails and names the scenario

  @story-10.1.15 @ci-contract
  Scenario: The allowlist only shrinks
    Given a scenario on the allowlist that a Playwright test now links to
    Then the traceability contract fails until the scenario is removed from the allowlist

  @story-10.1.17 @ci-contract
  Scenario: A file-level quarantine proves nothing
    Given an "@e2e" scenario linked only from a spec file with a file-level "test.fixme"
    And the scenario is not on the allowlist
    When the traceability contract runs
    Then it fails and names the scenario and the quarantine issue

  @story-10.1.17 @ci-contract
  Scenario: A scenario with two ids fails the build
    Given an "@e2e" scenario with two "@scenario:" tags
    When the traceability contract runs
    Then it fails and names the scenario

  @story-10.1.17 @ci-contract
  Scenario: A pull request that grows the allowlist is reported
    Given a pull request that raises the count of unlinked scenarios
    When the pull request policy runs
    Then it reports the old and the new count
