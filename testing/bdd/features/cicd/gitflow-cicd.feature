# Gitflow CI/CD acceptance specification — Epic 5.1
# Version: 1.4 | Date: Dec 5, 2026
# Changelog: 1.4 (Dec 5, 2026) story 5.1.5: the warning-only TDD trail check in pr-lint.yml (never fails the job, PR data only via env); 1.3 (Dec 5, 2026) agent instructions, the story command, the PR template and the development guide describe the red → green TDD commit cycle; 1.2 (Nov 24, 2026) the PDF feature file is now playlist-pdf-export.feature (#573); 1.1 (Nov 23, 2026) reworded a comment on the deferred 5.1.8 scenario; 1.0 first version.
# Plan: docs/plans/2026-10-30-gitflow-cicd-migration.md
#
# Tags:
#   @story-5.1.x   maps the scenario to its user story
#   @ci-contract   automatable by parsing .github/workflows/*.yml or scripts (Cucumber profile "ci")
#   @script        automatable with bats-core against scripts/*/*.sh
#   @deferred      blocked on another story; excluded from the "ci" and "ci-gate" profiles
#   @manual        verified on a sandbox branch / real GitHub run; record run URL in master-walkthrough.md
#
# Status: written test-first (Phase 0). Every scenario is expected to FAIL until its story is implemented.

Feature: Gitflow branching and CI/CD pipeline
  As the maintainer of Sacred Fire Songs
  I want main, develop and short-lived work branches with automated quality gates
  So that only verified changes reach staging and production

  # ── Chore 10.1.5: database CI job ────────────────────────────
  @story-10.1.5 @ci-contract
  Scenario: Database tests gate every pull request
    Given the workflow "ci.yml"
    Then it defines a job "db"
    And the "db" job runs "npm run test:db"
    And the "db" job runs "npm run test:bdd:seed"
    And the "db" job runs "npm run db:schema -- --check"

  # ── Story 5.1.1: PR quality gate ──────────────────────────────────────────
  @story-5.1.1 @ci-contract
  Scenario: CI runs the fast test layers on every pull request
    Given the workflow "ci.yml"
    Then it triggers on "pull_request" for branches "develop" and "main"
    And it defines the jobs "lint", "typecheck", "unit", "bdd" and "build"

  # #932: a work branch runs CI once, through its pull request, not also on every push.
  @story-5.1.1 @ci-contract
  Scenario: CI runs on push only for the integration and release branches
    Given the workflow "ci.yml"
    Then it triggers on "push" for branches "develop" and "main"
    And it does not trigger on "push" for the branch "feat/example"
    And it triggers on "pull_request" for branches "develop" and "main"

  # #935: the contract tests run in the pipeline job, beside the coverage run, with no check of their own.
  @story-5.1.1 @ci-contract
  Scenario: Contract tests run in the pipeline job, not in the coverage run
    Given the workflow "ci.yml"
    Then the "unit" job runs "npm run test:coverage"
    And the "pipeline" job runs "npm test -- --project contracts"

  @story-5.1.1 @ci-contract
  Scenario: PR smoke E2E runs against a local Supabase stack
    Given the workflow "e2e.yml"
    Then it triggers on "pull_request" for branches "develop" and "main"
    And it runs Playwright with "--grep @smoke"
    And it starts a local Supabase stack and reads no secrets

  @story-5.1.1 @manual
  Scenario: A failing unit test blocks the merge
    Given a pull request to "develop" that breaks a unit test
    When CI finishes
    Then the "unit" check is red
    And GitHub does not allow merging the pull request

  # ── Story 5.1.2: no false greens ──────────────────────────────────────────
  @story-5.1.2 @ci-contract
  # Since #797 no E2E job needs a secret, so none can be skipped for a missing one.
  Scenario: No E2E job depends on staging secrets
    Given the workflow "e2e.yml"
    Then it starts a local Supabase stack and reads no secrets

  # Deferred on #699 (build once, promote): #933 removed the polling step, and no
  # image build is gated on ci.yml yet (#941).
  @story-5.1.2 @ci-contract @deferred
  Scenario: Docker build waits for CI by dependency, not by polling
    Given the workflow "docker.yml"
    Then it does not contain "sleep" followed by "gh run watch"
    And it only runs after the "ci.yml" checks succeeded for the same commit

  # ── Story 5.1.3: one test tree, strict BDD ────────────────────────────────
  @story-5.1.3 @ci-contract
  Scenario: Unit tests live in exactly one directory
    Given the repository
    Then no "*.test.ts" file exists in "lib/unit-tests"
    And "npm test" runs "testing/unit/tests"

  @story-5.1.3 @ci-contract
  Scenario: All feature files are wired into Cucumber
    Given the file "cucumber.json"
    Then the default profile includes "testing/bdd/features/songs/song.feature"
    And it includes "testing/bdd/features/playlists/playlist-pdf-export.feature"
    And it includes "testing/bdd/features/cicd/gitflow-cicd.feature"

  # ── Story 5.1.4: protected long-lived branches ────────────────────────────
  @story-5.1.4 @manual
  Scenario Outline: Long-lived branches are protected
    Given the branch "<branch>"
    Then force pushes are blocked
    And deletion is blocked
    And the rules apply to administrators
    And the required checks are "lint, typecheck, unit, bdd, build, e2e"

    Examples:
      | branch  |
      | main    |
      | develop |

  @story-5.1.4 @manual
  Scenario: develop is the default branch
    Given the GitHub repository settings
    Then the default branch is "develop"

  # ── Story 5.1.5: branch & PR policy ───────────────────────────────────────
  @story-5.1.5 @ci-contract
  Scenario Outline: Pull request base/head policy
    Given a pull request from "<head>" into "<base>"
    When the "pr-lint" workflow runs
    Then the policy check is "<result>"

    Examples:
      | head                              | base    | result |
      | feat/300-new-thing                | develop | pass   |
      | fix/301-bug                       | develop | pass   |
      | chore/tooling                     | develop | pass   |
      | docs/guide                        | develop | pass   |
      | feat/300-new-thing                | main    | fail   |
      | develop                           | main    | pass   |
      | hotfix/302-prod-crash             | main    | pass   |
      | release-please--branches--main    | main    | pass   |
      | random-branch                     | develop | fail   |

  @story-5.1.5 @ci-contract
  Scenario: PR titles must be Conventional Commits
    Given a pull request titled "added stuff"
    When the "pr-lint" workflow runs
    Then the title check fails

  @story-5.1.5 @ci-contract
  Scenario: The TDD trail check in pr-lint only warns
    Given the workflow "pr-lint.yml"
    Then it runs "scripts/cicd/lib/tddTrail.mjs" in a step that cannot fail the job
    And that step receives pull request data only through environment variables
    And it may read pull requests

  # ── Story 5.1.6: scripts follow Gitflow ───────────────────────────────────
  @story-5.1.6 @script
  Scenario: start-issue branches work from develop
    When I run "scripts/cicd/start-issue.sh 300 feat new thing"
    Then the branch "feat/300-new-thing" is created from "origin/develop"

  @story-5.1.6 @script
  Scenario: start-issue branches hotfixes from main
    When I run "scripts/cicd/start-issue.sh 302 hotfix prod crash"
    Then the branch "hotfix/302-prod-crash" is created from "origin/main"

  @story-5.1.6 @script
  Scenario: Preview script prints the image names CI actually pushes
    When I run "scripts/cicd/dev2preview.sh --dry-run" on branch "feat/300-new-thing"
    Then it prints "ghcr.io/demeesterroeland/sacred-fire-songs-app:feat-300-new-thing"

  @story-5.1.6 @script
  Scenario: No script bypasses branch protection
    Given all files in "scripts/"
    Then none contains "gh pr merge" with "--admin"

  # ── Story 5.1.7: develop images (deployment is out of scope) ─────────────
  # Re-scoped Nov 3, 2026: this public repo publishes images only. Deploying them
  # to a server is the self-hoster's concern and lives outside the repository.
  @story-5.1.7 @ci-contract
  Scenario: Pushing develop publishes staging images
    Given the workflow "docker.yml"
    Then a push to "develop" builds images tagged "develop" and the short SHA
    And no image is tagged "latest"

  @story-5.1.7 @ci-contract
  Scenario: No workflow deploys to a server
    Given every workflow in ".github/workflows"
    Then no workflow opens an SSH connection
    And no workflow uses a deployment environment

  @story-5.1.7 @ci-contract
  Scenario: The isolation check guards the public repo
    Given the workflow "ci.yml"
    Then it has a job "isolation" that fails when the secret "ISOLATION_DENYLIST" is missing

  # ── Story 5.1.8: promotion develop → main, versioned release images ───────
  # Re-scoped Nov 5, 2026: CI and image delivery live in this repo; deploying a
  # release (CD, approvals, deploy secrets) lives outside the public repository.
  @story-5.1.8 @ci-contract
  Scenario: A published release builds versioned images
    Given the workflow "docker.yml"
    Then it triggers on "release" type "published"
    And it tags release images with the release version
    And no image is tagged "latest"

  # #602: "no image is tagged" checks the tags docker/metadata-action would
  # generate (testing/support/metadataTags.ts), not the workflow text: with the
  # default flavor latest=auto it adds "latest" on its own for a release tag.
  @story-5.1.8 @ci-contract
  Scenario: A release never publishes latest
    Given the workflow "docker.yml"
    When the Docker workflow runs for the release "v1.9.1"
    Then the app and migrator images are tagged "v1.9.1" and "1.9.1"
    And no generated tag is "latest"

  @story-5.1.8 @ci-contract
  Scenario: The contract test checks real tags
    Given the workflow "docker.yml" without its "latest=false" flavor
    When the Docker workflow runs for the release "v1.9.1"
    Then the contract check finds the tag "latest"

  @story-5.1.8 @ci-contract
  Scenario: No workflow deploys a release
    Given every workflow in ".github/workflows"
    Then no workflow uses a deployment environment
    And no workflow file name starts with "deploy"

  @story-5.1.8 @script
  Scenario: The promotion script merges develop into main with a merge commit
    When I run "scripts/cicd/develop2main.sh --yes --skip-release"
    Then it opens a pull request from "develop" into "main"
    And it merges that pull request with "--merge", never with "--squash" or "--admin"

  @story-5.1.8 @manual
  Scenario: Promotion from develop to main keeps history
    Given "develop" contains squashed commits "feat: a" and "fix: b"
    When the release PR from "develop" into "main" is merged
    Then it is merged with a merge commit
    And Release Please proposes a minor version with both entries in the changelog

  # Deferred with 5.1.2 / 5.1.11: needs a CI E2E database on private infrastructure.
  @story-5.1.8 @ci-contract @deferred
  Scenario: Promotion PR requires the slow test layers
    Given a pull request from "develop" into "main"
    Then the required checks include the full E2E suite against staging
    And the required checks include the k6 performance thresholds

  # ── Story 5.1.9: back-merge ───────────────────────────────────────────────
  @story-5.1.9 @ci-contract
  Scenario: main is merged back into develop after every push to main
    Given the workflow "back-merge.yml"
    Then it triggers on "push" to "main"
    And it opens a pull request from "main" into "develop"

  @story-5.1.9 @ci-contract
  Scenario: The back-merge PR runs CI and reports conflicts
    Given the workflow "back-merge.yml"
    Then it opens the pull request with the secret "RELEASE_PLEASE_TOKEN" and fails when it is missing
    And it labels the pull request "back-merge-conflict" when main does not merge cleanly
    And it lists the conflicting files in a pull request comment
    And it never merges the pull request itself

  @story-5.1.9 @manual
  Scenario: Release version bump reaches develop
    Given Release Please released "v1.8.0" on "main"
    When the back-merge pull request is merged
    Then "package.json" on "develop" has version "1.8.0"

  # ── Story 5.1.10: hotfix ──────────────────────────────────────────────────
  @story-5.1.10 @manual
  Scenario: Hotfix goes straight to production and back to develop
    Given a production bug tracked in issue 302
    When I start "hotfix/302-prod-crash" from "main" and merge its PR into "main"
    Then Release Please releases a patch version
    And the fix is back-merged into "develop"

  # ── Story 5.1.11: test pyramid schedule ───────────────────────────────────
  @story-5.1.11 @ci-contract
  # The nightly E2E run uses a local Supabase stack (#797).
  Scenario: Nightly full suite runs on a schedule
    Given the workflow "e2e.yml"
    Then it has a "schedule" trigger

  # Deferred on #296: k6 needs a deployed target, so performance.yml has no schedule yet (#941).
  @story-5.1.11 @ci-contract @deferred
  Scenario: Nightly performance run on a schedule
    Given the workflow "performance.yml"
    Then it has a "schedule" trigger

  @story-5.1.11 @manual
  Scenario: A nightly failure is visible
    Given the nightly E2E run fails
    Then a GitHub issue labelled "ci-nightly" is opened or updated

  # ── Story 5.1.12: supply chain ────────────────────────────────────────────
  @story-5.1.12 @ci-contract
  Scenario: Third-party actions are pinned
    Given every workflow in ".github/workflows"
    Then every "uses:" reference to a third-party action is pinned to a 40-character commit SHA
    And every workflow declares top-level "permissions"

  @story-5.1.12 @ci-contract
  Scenario: Dependabot updates actions and npm
    Given the file ".github/dependabot.yml"
    Then it has update entries for "github-actions" and "npm" targeting "develop"

  # ── Story 5.1.13: documentation ───────────────────────────────────────────
  @story-5.1.13 @ci-contract
  Scenario Outline: Guides, templates and agent commands describe Gitflow
    Given the file "<file>"
    Then outside its changelog it mentions <terms>
    And outside its changelog it never says "GitHub Flow" or "no develop branch"

    Examples:
      | file                               | terms                                          |
      | docs/guides/git-workflow.md        | "develop", "hotfix/", "back-merge" and "main"  |
      | docs/guides/development-workflow.md | "develop", "hotfix/", "back-merge" and "main" |
      | .github/pull_request_template.md   | "develop", "hotfix/", "test:bdd:unit" and "main" |
      | .claude/commands/start-story.md    | "origin/develop", "start-issue.sh", "PR" and "develop" |
      | README.md                          | "develop", "hotfix/", "Conventional Commit" and "main" |

  @ci-contract
  Scenario Outline: Agent instructions and templates require red → green TDD commits
    Given the file "<file>"
    Then outside its changelog it mentions <terms>

    Examples:
      | file                                | terms                                               |
      | AGENTS.md                           | "red –", "green –", "Red → green commits" and "--no-verify" |
      | .claude/commands/start-story.md     | "red –", "green –", "refactor(scope)" and "Red → green commits" |
      | .github/pull_request_template.md    | "TDD trail", "red –", "green –" and "exempt"         |
      | docs/guides/development-workflow.md | "red –", "green –", "Red → green commits" and "AGENTS.md" |

  @story-5.1.13 @ci-contract
  Scenario: Guides have a version header
    Given the file "docs/guides/development-workflow.md"
    Then it has a "**Version:**" header and a changelog table

  # ── Story 5.1.14: cut-over ────────────────────────────────────────────────
  @story-5.1.14 @manual
  Scenario: Dress rehearsal passes end to end
    Given a trivial "docs:" change on a work branch
    When it goes through develop, staging, the release PR, production approval and back-merge
    Then every stage succeeds
    And the run URLs are recorded in "docs/logbook/master-walkthrough.md"
