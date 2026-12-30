# Version: 1.0 | Date: Dec 6, 2026
# Changelog
# 1.0 | Dec 6, 2026 | Issue #801: revoking a personal access token is write-once and server-timed.
#
# Layering:
#   @seed – steps in testing/bdd/steps/profile/access-token-revocation.steps.ts run SQL against the
#           local Supabase database as the `authenticated` role (what the data API does), inside a
#           rolled-back transaction. The same rule is covered by supabase/tests/database/tokens.test.sql.
@story-8.1.1
Feature: A revoked token stays revoked
  As a member, I want a revoked access token to stay revoked, so that nobody can bring it back.

  @seed
  Scenario: An owner cannot un-revoke a token
    Given a member with a revoked personal access token
    When the member sets "revoked_at" back to null through the data API
    Then the update is refused
    And the token is still revoked

  @seed
  Scenario: Revocation time is set by the server
    Given a member with an active personal access token
    When the member revokes it with a "revoked_at" in the future
    Then the token is revoked as of now, or the update is refused

  @seed
  Scenario: An admin cannot un-revoke a token either
    Given an admin and another member's revoked token
    When the admin sets "revoked_at" back to null
    Then the update is refused
