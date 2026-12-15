# Smart CI gating for docs-only changes and draft pull requests — Chore 12.1.3 (#934, Epic 12.1 #931)
# Version: 1.0 | Date: Dec 10, 2026
# Changelog: 1.0 (Dec 10, 2026) first version.
#
# Tags: @story-12.1.3 maps the scenario to the chore; @ci-contract parses .github/workflows/*.yml and runs
# scripts/cicd/lib/changedScope.mjs (Cucumber profiles "ci" and "ci-gate").

Feature: Smart CI gating for docs-only changes and draft pull requests
  As the maintainer of Sacred Fire Songs
  I want documentation and draft pull requests to skip the slow database, build and browser steps
  So that feedback is fast while no code change can merge without them

  @story-12.1.3 @ci-contract
  Scenario: A docs-only pull request skips the heavy steps while every required check reports
    Given a pull request into develop that changes only "docs/guides/development-workflow.md" and "README.md"
    When the change classifier decides
    Then the heavy steps are skipped
    And the required jobs "db", "build" and "e2e" always run and guard every step after the classifier
    And the jobs "lint", "typecheck", "unit", "bdd", "pipeline" and "isolation" always run in full
    And no CI or E2E trigger has a paths filter

  @story-12.1.3 @ci-contract
  Scenario Outline: The change classifier fails closed
    Given a <event> event that changes <files>
    When the change classifier decides
    Then the heavy steps run

    Examples:
      | event        | files                                       |
      | pull_request | "docs/guides/a.md" and "app/page.tsx"       |
      | pull_request | "docs/design/db-schema.sql" and "README.md" |
      | pull_request | "docs/design/emails/invite.html" and "README.md" |
      | pull_request | "lib/songs/README.md" and "README.md"       |
      | push         | "docs/guides/a.md" and "README.md"          |
      | schedule     | "docs/guides/a.md" and "README.md"          |

  @story-12.1.3 @ci-contract
  Scenario: A pull request with unknown changes runs in full
    Given a pull request into develop whose changed files are unknown
    When the change classifier decides
    Then the heavy steps run

  @story-12.1.3 @ci-contract
  Scenario: A draft pull request gives fast feedback without bypassing merge safety
    Given a draft pull request into develop that changes only "app/page.tsx" and "lib/chordUtils.ts"
    When the change classifier decides
    Then the heavy steps are skipped
    And on a draft the jobs "db", "build" and "e2e" report under another name than their required check
    And on a ready pull request they report under their required check name
    And CI and E2E run again when the pull request is marked "ready_for_review"

  @story-12.1.3 @ci-contract
  Scenario: A docs-only merge into develop builds no image
    Given the workflow "docker.yml"
    Then a push to develop skips the image build only when the change is docs-only and the previous commit got its image
