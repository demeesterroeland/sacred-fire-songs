# Sacred Fire Songs – Admin resends an expired invitation (Story 3.6.9, issue #714)
# Version: 1.0 | Date: Dec 6, 2026
#
# Layering:
#   @unit – steps in testing/bdd/steps/admin/admin-resend-invitation.steps.ts drive lib/admin/resendInvitation.ts
#           with an in-memory admin client (the auth server is a double), plus the error-page wording of
#           lib/auth/notice.ts; mirrored by testing/unit/tests/lib/admin/resendInvitation.test.ts (Vitest). The
#           "expired link" scenario builds the error address with authErrorPath itself; that /auth/confirm really adds
#           flow=invite to it is pinned by testing/unit/tests/app/auth/confirm/confirmRoute.test.ts (Vitest).
#   @seed – the access rules of the audit table against the local Supabase database (rolled-back transaction). It
#           inserts the row with its own SQL and does NOT run resendInvitation.
# What the real auth server does for a second inviteUserByEmail (same user id, a new mail with a fresh link,
# the earlier link stops working, `email_exists` once the link was used) was measured on a local stack and is
# recorded in the pull request; it cannot be a @seed scenario because the CI database job has no auth secret key.

@adminResendInvitation
Feature: Admin resends an expired invitation
  As an Admin, I want to resend an invitation whose link has expired,
  so that an invited person who was too late can still join without me deleting and re-creating the account.

  @unit
  Scenario: Admin resends an expired invitation
    Given an admin session is active for invitation resend
    And "invitee@sfs.example" was invited as "gatekeeper" and has not signed in yet
    When the admin chooses "Resend invitation" on the user's detail page
    Then a new invitation is sent to "invitee@sfs.example" that returns to "/auth/finish-registration"
    And the audit log records who resent it
    And the account keeps its role "gatekeeper" and is not recreated

  @unit
  Scenario: No resend for an account that is already active
    Given an admin session is active for invitation resend
    And "active@sfs.example" has signed in at least once
    Then the detail page offers no "Resend invitation"
    When the admin chooses "Resend invitation" on the user's detail page
    Then resending is refused with "notInvited" and nothing is sent

  @unit
  Scenario Outline: A confirmed account gets the one-time password way out instead
    Given an admin session is active for invitation resend
    And "<email>" <situation>
    Then the detail page offers no "Resend invitation" but points to the one-time password
    When the admin chooses "Resend invitation" on the user's detail page
    Then resending is refused with "notInvited" and nothing is sent

    Examples:
      | email                | situation                                                          |
      | opened@sfs.example   | opened the invitation link but never chose a password              |
      | created@sfs.example  | was created with a one-time password and has not signed in yet     |

  @unit
  Scenario: Someone who finished registering gets neither a resend nor a note
    Given an admin session is active for invitation resend
    And "done@sfs.example" chose a password but has not opened a page yet
    Then the detail page offers no "Resend invitation" and no note

  @unit
  Scenario: A suspended account cannot be re-invited
    Given an admin session is active for invitation resend
    And "blocked@sfs.example" was invited and is suspended
    When the admin chooses "Resend invitation" on the user's detail page
    Then resending is refused with "suspended" and nothing is sent

  @unit
  Scenario: Only an active admin can resend
    Given a non-admin session is active for invitation resend
    And "invitee@sfs.example" was invited as "member" and has not signed in yet
    When the admin chooses "Resend invitation" on the user's detail page
    Then resending is refused with "unauthorized" and nothing is sent

  @unit
  Scenario: The auth server rate-limits the mail
    Given an admin session is active for invitation resend
    And "invitee@sfs.example" was invited as "member" and has not signed in yet
    And the auth server refuses another mail for now
    When the admin chooses "Resend invitation" on the user's detail page
    Then resending is refused with "rateLimited" and nothing is recorded

  @unit
  Scenario: A failing audit entry never deletes the account
    Given an admin session is active for invitation resend
    And "invitee@sfs.example" was invited as "member" and has not signed in yet
    And the audit log cannot be written
    When the admin chooses "Resend invitation" on the user's detail page
    Then the invitation counts as sent but not recorded, and the account still exists

  @unit
  Scenario: The invitee opens an expired link
    Given the invite link has expired
    When the invitee opens it
    Then the app explains the link expired and to ask an admin for a new invitation
    And an expired link of another kind keeps the general sentence

  @seed
  Scenario: The audit table takes a user_invite_resent row from the service role and shows it to admins only (SQL access rules, resendInvitation is not run)
    Then the server can record a user_invite_resent audit entry with the service role
    And the admin account can read the user_invite_resent audit entry
    And the member account cannot read the admin audit log for resend entries
