# Sacred Fire Songs – The schema reference always matches the migrations
# Version: 1.0 | Date: Dec 6, 2026
#
# Living Gherkin description of Chore 9.1 (#821): docs/design/db-schema.sql is generated from supabase/migrations/
# with `npm run db:schema` and committed. CI generates it again and fails on any difference. The migrations stay the
# only way to install or upgrade a database; the file is a reference to read.
#   @ci-contract – Cucumber steps in testing/bdd/steps/cicd/schema-reference.steps.ts read .github/workflows/ci.yml
#                  and run the comparison of scripts/db/lib/throwawayStack.mjs on text.
#   @seed        – the same steps build the schema in a throwaway Supabase stack (Docker; about a minute, once per run)
#                  and read the local database (DATABASE_URL) for the storage policies.
#
# Run: npm run test:bdd:ci-gate (the contracts), npm run test:bdd:seed (the generation)
#
# Changelog
#   1.0 – Dec 6, 2026 – Initial catalogue (#821).

Feature: The schema reference always matches the migrations

  @story-821 @ci-contract
  Scenario: A migration without a regenerated schema file fails CI
    Given the workflow "ci.yml"
    Then it defines a job "db"
    And the "db" job runs "npm run db:schema -- --check"
    And a schema file that is out of date is reported with its difference and the command "npm run db:schema"

  @story-821 @ci-contract
  Scenario: An edit by hand fails CI
    Given the committed schema file
    And someone edits one line of it by hand
    When it is compared with the schema the migrations build
    Then the comparison fails and shows the edited line

  @story-821 @seed
  Scenario: A changed function appears once
    Given two migrations define the same function
    When the schema file is generated
    Then it contains only the newest definition of that function

  @story-821 @seed
  Scenario: Generating twice gives the same file
    Given the migrations did not change
    When the schema file is generated twice
    Then both files are identical

  @story-821 @seed
  Scenario: Storage access rules are included
    Given the migrations create policies on storage.objects
    When the schema file is generated
    Then it contains those policies
