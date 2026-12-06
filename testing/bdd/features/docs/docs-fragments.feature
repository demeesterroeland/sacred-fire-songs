# Version: 1.0 | Date: Dec 5, 2026
# Changelog
# 1.0 | Dec 5, 2026 | Issue #670: conflict-free logbook, changelogs and story status through per-session and per-change fragment files. @ci-contract scenarios run in `npm run test:bdd:ci-gate`; @vitest scenarios are executable in testing/unit/tests/docs/.
@story-670
Feature: Parallel sessions never conflict in docs/
  As a maintainer working with several agents in parallel
  I want each session to write its logbook and changelog notes to its own file
  So that parallel branches never touch the same lines and merging into develop needs no manual conflict resolution

  # Executable: testing/unit/tests/docs/parallelBranches.test.ts (real git, throw-away repositories)
  @vitest
  Scenario: Two parallel sessions sync their logbook without a conflict
    Given two work branches created from the same develop commit
    And each branch writes its own file under docs/logbook/sessions/
    When both branches are merged into develop one after the other
    Then git reports no conflict in docs/logbook/
    And each session has its own file under docs/logbook/sessions/

  # Executable: testing/unit/tests/docs/logbookMasters.test.ts, buildLogbookCli.test.ts, logbookMigration.test.ts
  @vitest
  Scenario: Master logbook files are generated, not hand-edited
    Given session fragments under docs/logbook/sessions/
    When I run the logbook build script
    Then master-tasks.md, master-walkthrough.md and master-timetracking.md contain the old history followed by every fragment in date order
    And the time total equals the sum of all rows
    And running the script twice gives the same output

  # Executable: testing/unit/tests/docs/changelogApply.test.ts (every versioned file of docs/), releaseChangelogsCli.test.ts
  @vitest
  Scenario: Changes to versioned docs files do not fight over the version number
    Given two branches that both change docs/design/application-analysis&design.md
    When each adds a changelog fragment under docs/design/changelog.d/ without a version number
    And both are merged into develop
    Then git reports no conflict in the design doc header or changelog table
    And the promotion of develop to main assigns one version per fragment and writes the changelog rows

  # Executable: testing/unit/tests/docs/parallelBranches.test.ts, storyStatusLines.test.ts
  @vitest
  Scenario: Two stories of the same epic merge without a docs conflict
    Given two work branches that each implement a story of the same epic
    And each updates the story status, a changelog fragment and its logbook session file
    When both are merged into develop one after the other
    Then git reports no conflict in docs/

  # Executable: testing/unit/tests/docs/docsGuard.test.ts, checkDocsGuardCli.test.ts
  @vitest
  Scenario: A guard flags a work branch that edits a generated master file
    Given a work branch that edits docs/logbook/master-tasks.md or a "**Version:**" header
    When the pr-policy job runs the docs guard
    Then it names the file and the fragment to write instead
    And the release branch chore/docs-release-* and the promotion are exempt

  # Executable: testing/bdd/steps/cicd/gitflow-cicd.steps.ts ("Given the file" / "Then outside its changelog")
  @ci-contract
  Scenario Outline: Agents follow the new rules
    Given the file "<file>"
    Then outside its changelog it mentions <terms>

    Examples:
      | file                                     | terms                                                                                    |
      | AGENTS.md                                | "docs/logbook/sessions", "changelog.d", "npm run docs:release" and "Never edit them on a work branch" |
      | .claude/commands/sync-artifacts.md       | "docs/logbook/sessions", "## Tasks", "## Walkthrough" and "## Time"                      |
      | .claude/commands/update-doc-changelog.md | "changelog.d", "file:", "date:" and "No `version:` line"                                 |
      | docs/guides/development-workflow.md      | "docs:release", "changelog.d", "docs/logbook/sessions" and "develop2main.sh"             |

  @ci-contract
  Scenario: The agent instructions no longer tell agents to bump versions or append to the masters
    Given the file "AGENTS.md"
    Then outside its changelog it never says "Increment the version number" or "APPEND** only"
