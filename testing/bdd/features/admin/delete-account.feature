# Version: 1.0 | Date: Dec 8, 2026
# Changelog
# 1.0 | Dec 8, 2026 | Story 3.6.14 (#912): delete a user account, by an admin or by the member.
#
# Living Gherkin specification. @seed: the real database functions, as the real database roles, rolled back after
# every scenario. The server side (Auth ban, files, daily run) is in testing/unit/tests/lib/admin/.
# Privileges: supabase/tests/database/account_deletion.test.sql.
#
# Run: npm run test:bdd:seed
@story-3.6.14
Feature: Delete a user account
  As a Member or an Admin
  I want an account to be deleted after a period in which it can be undone
  So that somebody's personal data goes away without losing the songs of the community

  Rule: A request blocks the account at once

    @seed
    Scenario: A member asks to delete their own account
      When the member asks to delete their own account
      Then the account of the member is blocked
      And it will be deleted in 14 days

    @seed
    Scenario: An admin deletes a member
      When the admin asks to delete the account of the member
      Then the account of the member is blocked
      And it will be deleted in 14 days

    @seed
    Scenario Outline: Who cannot ask for it
      When the <who> asks to delete the account of the member
      Then the request is refused with "not_allowed"
      And the account of the member is not blocked

      Examples:
        | who        |
        | gatekeeper |
        | musician   |

    @seed
    Scenario: The typed address must be the address of the account
      When the admin asks to delete the account of the member but types another address
      Then the request is refused with "confirmation"
      And the account of the member is not blocked

    @seed
    Scenario: The last active admin stays
      When the admin asks to delete their own account
      Then the request is refused with "last_admin"

    @seed
    Scenario: Asking twice does not move the date
      Given the admin asked 5 days ago to delete the account of the member
      When the admin asks to delete the account of the member
      Then the request is refused with "already_requested"
      And it will be deleted in 9 days
