# Sacred Fire Songs – Admin suspends and reactivates user accounts (Story 3.6.3, issue #276)
# Version: 1.4 | Date: Dec 6, 2026
#
# Living Gherkin description of suspending and reactivating a user account (Epic 3.6 #257).
# Same layering as testing/bdd/features/admin/admin-users.feature:
#   @unit – Cucumber steps in testing/bdd/steps/admin/admin-suspend-users.steps.ts driving
#           lib/admin/userSuspension.ts with in-memory doubles for the database function and the
#           Auth ban; mirrored by testing/unit/tests/lib/admin/adminUserSuspension.test.ts,
#           userSuspensionAction.test.ts and proxySuspendedAccount.test.ts.
#   @seed – the same steps against the local Supabase database (DATABASE_URL, default
#           postgresql://postgres:postgres@127.0.0.1:54322/postgres): the SECURITY DEFINER function
#           fn_admin_set_user_suspension, the guards and RLS. Writes run in a rolled-back transaction.
#   @e2e  – Playwright spec testing/e2e/tests/admin/suspend-users.spec.ts (dialog, cancel, badge).
#
# Run: npm run test:bdd:unit, npm run test:bdd:seed
#
# What "suspended" means: the Supabase Auth ban (no sign-in, no token refresh, the old access token is
# refused by the Auth server) plus profiles.status = 'suspended' (UI, guards, no admin rights, no writes
# through the API). The user's songs, versions, recordings and playlists are never touched.
#
# Changelog
#   1.4 – Dec 6, 2026 – Issue #717: database functions that write (SECURITY DEFINER) refuse a suspended account.
#   1.3 – Dec 6, 2026 – Issue #785: the browser notices that the proxy cleared a suspended session.
#   1.2 – Dec 5, 2026 – Auth exceptions roll back the database change; failed reactivation restores the original suspension metadata.
#   1.1 – Dec 5, 2026 – Review fixes: retrying repairs a half-done ban; every table with RLS carries the write guard.
#   1.0 – Dec 5, 2026 – Initial catalogue for Story 3.6.3 acceptance criteria.

@adminSuspend
Feature: Admin suspends and reactivates user accounts
  As an Admin, I want to suspend and reactivate user accounts, so that I can stop abusive or
  compromised accounts from using the app without deleting their contributions.

  Background:
    Given the seeded test accounts exist
      | role       | email                  | profile role |
      | admin      | admin@sfs.example      | admin        |
      | musician   | expert@sfs.example     | expert       |
      | member     | member@sfs.example     | member       |
      | gatekeeper | gatekeeper@sfs.example | gatekeeper   |

  Rule: An admin suspends a user with a reason, and reactivates them

    @unit
    Scenario: Suspending a user records the reason and bans the account
      When the admin suspends the member with the reason "Repeated spam links"
      Then the suspension succeeds
      And the database function was asked to suspend the member with the reason "Repeated spam links"
      And the member is banned in the authentication service

    @unit
    Scenario: A suspension needs a reason
      When the admin suspends the member with the reason "   "
      Then the suspension is refused with "reason_required"
      And nothing was changed in the database or the authentication service

    @unit
    Scenario: A suspension changes nothing when the server cannot ban
      Given the server has no secret key configured
      When the admin suspends the member with the reason "Spam"
      Then the suspension is refused with "not_configured"
      And nothing was changed in the database or the authentication service

    @unit
    Scenario: A failed ban rolls the database back
      Given the authentication service refuses to ban
      When the admin suspends the member with the reason "Spam"
      Then the suspension is refused with "failed"
      And the database was asked to reactivate the member again

    @unit
    Scenario: Reactivating a user lifts the ban
      When the admin reactivates the member
      Then the suspension succeeds
      And the member's ban is lifted in the authentication service

    @seed
    Scenario: Suspending a user in the database
      When the admin suspends the member in the database with the reason "Repeated spam links"
      Then the member's status is "suspended" with the reason "Repeated spam links"
      And the suspension records the admin and the time
      And the audit log has an entry "user_suspended" by the admin for the member with the reason "Repeated spam links"

    @seed
    Scenario: Reactivating a user in the database
      Given the member is suspended
      When the admin reactivates the member in the database
      Then the member's status is "active" and no suspension details remain
      And the audit log has an entry "user_reactivated" by the admin for the member

    @seed
    Scenario: A failed Auth unban restores the original suspension metadata
      Given the member is suspended
      When the admin's reactivation is rolled back after the Auth change fails
      Then the member's original suspension metadata is restored
      And the rollback reason is recorded in the audit log

    @seed
    Scenario: A suspended user keeps their songs, versions and playlists
      Given the member owns a public playlist "Kept playlist"
      And the member is suspended
      Then a guest can still read the playlist "Kept playlist"
      And the member's profile row still exists

  Rule: An admin cannot lock themselves out and the last active admin stays

    @seed
    Scenario: An admin cannot suspend themselves
      When the admin tries to suspend the admin in the database
      Then the database refuses with the code "self"
      And the admin is still active

    @seed
    Scenario: The last active admin cannot be suspended by another privileged path
      When the service role suspends the admin directly
      Then the database refuses with "At least one active admin is required"
      And the admin is still active

    @seed
    Scenario: A second admin makes the first one suspendable
      Given the gatekeeper is also an admin
      When the service role suspends the admin directly
      Then the admin's status is "suspended"

    @seed
    Scenario: A suspension and a role change take the same lock
      Then the suspension function and the last-admin guard take the advisory lock of the role change

  Rule: Only active admins can suspend, and only through the function

    @seed
    Scenario Outline: Non-admins cannot suspend users
      When the <account> tries to suspend the member in the database
      Then the database refuses with the code "not_admin"
      And the member is still active

      Examples:
        | account    |
        | gatekeeper |
        | musician   |
        | member     |

    @seed
    Scenario: An admin cannot change the status with a plain update
      When the admin updates the member's status directly
      Then the database refuses the direct update
      And the member is still active

    @seed
    Scenario: A user cannot reactivate themselves
      Given the member is suspended
      When the member updates their own status directly
      Then the database refuses the direct update
      And the member is still suspended

  Rule: A suspended account loses its powers at once

    @seed
    Scenario: A suspended admin is no admin
      Given the gatekeeper is also an admin
      And the admin is suspended
      Then fn_is_admin() is false for the admin

    @seed
    Scenario: A suspended user cannot write, even with a token that is still valid
      Given the member is suspended
      When the member tries to create a playlist
      Then the database refuses the write

    @seed
    Scenario: An active user still writes as before
      When the member tries to create a playlist
      Then the playlist is created

    @seed
    Scenario: Every table with row-level security carries the suspension write guard
      Then every public table with row-level security has the three "Suspended accounts" policies

  Rule: A suspended account cannot write through database functions

    # SECURITY DEFINER functions bypass row-level security, so each one that writes checks the
    # status itself (issue #717). The caller of every example is allowed to use the function while active.

    @seed
    Scenario Outline: A suspended user calls a writing function
      Given the <account> can use "<function>"
      And the <account> is suspended
      When the <account> calls "<function>" with a token that is still valid
      Then the database refuses the write

      Examples:
        | function                         | account    |
        | fn_suggest_song_link             | member     |
        | fn_withdraw_song_link_suggestion | member     |
        | fn_decline_song_link_suggestion  | gatekeeper |
        | fn_accept_song_link_suggestion   | gatekeeper |
        | fn_link_song_as_version          | gatekeeper |
        | fn_reopen_song_link_suggestion   | admin      |
        | fn_clear_catalog_edit            | admin      |
        | admin_set_user_role              | admin      |
        | fn_admin_set_user_suspension     | admin      |

    @seed
    Scenario Outline: An active user calls the same function as before
      Given the <account> can use "<function>"
      When the <account> calls "<function>" with a token that is still valid
      Then the call succeeds

      Examples:
        | function                         | account    |
        | fn_suggest_song_link             | member     |
        | fn_withdraw_song_link_suggestion | member     |
        | fn_decline_song_link_suggestion  | gatekeeper |
        | fn_accept_song_link_suggestion   | gatekeeper |
        | fn_link_song_as_version          | gatekeeper |
        | fn_reopen_song_link_suggestion   | admin      |
        | fn_clear_catalog_edit            | admin      |
        | admin_set_user_role              | admin      |
        | fn_admin_set_user_suspension     | admin      |

    @seed
    Scenario: Every writing SECURITY DEFINER function checks the status
      Then every writing SECURITY DEFINER function that "authenticated" can execute calls fn_is_suspended()

  Rule: The browser notices that the server cleared a suspended session

    # The header behaviour (navigation, focus, guest header) is covered by
    # testing/unit/tests/components/common/headerSessionGone.test.tsx.
    @unit
    Scenario: The cleared session cookie tells the browser the session is gone
      Given the browser holds the session cookie in two chunks and another cookie
      Then the browser sees a server session
      When the server clears the session cookies of the suspended user
      Then the browser sees no server session

  Rule: The audit log is for admins

    @seed
    Scenario: Only admins read the audit log
      Given the admin has suspended the member
      Then the admin can read the audit entry
      And the member cannot read any audit entry
