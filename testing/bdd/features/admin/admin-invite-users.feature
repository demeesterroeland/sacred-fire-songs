# Sacred Fire Songs – Admin invites or creates users with a role (Story 3.6.2, issue #275)
# Version: 1.2 | Date: Dec 5, 2026
#
# Layering:
#   @unit – steps in testing/bdd/steps/admin/admin-invite-users.steps.ts drive lib/admin/inviteUser.ts with an
#           in-memory admin client; mirrored by testing/unit/tests/lib/admin/inviteUser.test.ts (Vitest).
#   @seed – the same steps against the local Supabase database (rolled-back transaction): the audit log
#           and the "Invited" marker (migration 20261205120000_admin_invite_users.sql).
# The invitation e-mail itself is the UX v3 template docs/design/emails/invite.html (Story 6.2.27, #632).
#
# Changelog
#   1.2 – Dec 5, 2026 – A missing site URL is reported as "siteNotConfigured" (not the secret-key message).
#   1.1 – Dec 5, 2026 – Review of PR #679: roles Member / Expert / Gatekeeper / Admin, audit actions user_invited / user_created,
#                       invited users choose a password on /auth/finish-registration, strict-policy one-time password,
#                       rollback and site-URL scenarios.
#   1.0 – Dec 5, 2026 – Initial specification for Story 3.6.2.

@adminInvite
Feature: Admin invites or creates users with a role
  As an Admin, I want to invite a new user by e-mail (or create an account directly) with a chosen role,
  so that I can onboard community members without them having to self-register.

  @unit
  Scenario: Invite a new user by e-mail
    Given I am logged in as an Admin
    When I invite "New.Person@example.com" as "member"
    Then an invitation is sent to "new.person@example.com" that returns to "/auth/finish-registration"
    And the new account has the role "member" and the status "Invited"
    And the audit log records that I invited "new.person@example.com" as "member"

  @unit
  Scenario: Create a user directly
    Given I am logged in as an Admin
    When I create a user "gate@example.com" as "gatekeeper"
    Then the account is confirmed and has the role "gatekeeper"
    And I am shown a one-time password once
    And the audit log records the creation of "gate@example.com"
    And the one-time password has a lower-case letter, an upper-case letter, a digit and a symbol
    And the audit log does not contain the one-time password

  @unit
  Scenario Outline: Invalid or duplicate e-mail
    Given I am logged in as an Admin
    And "member@sfs.example" is already registered
    When I invite "<email>" as "member"
    Then I see the error "<error>" and no account or invitation is created

    Examples:
      | email                | error        |
      | not-an-email         | invalidEmail |
      | a@b                  | invalidEmail |
      | Member@sfs.example   | duplicate    |

  @unit
  Scenario: Only the listed roles can be handed out
    Given I am logged in as an Admin
    When I invite "new@example.com" as "root"
    Then I see the error "invalidRole" and no account or invitation is created

  @unit
  Scenario: An expert can be invited (only the legacy musician role cannot)
    Given I am logged in as an Admin
    When I invite "singer@example.com" as "expert"
    Then the new account has the role "expert" and the status "Invited"

  @unit
  Scenario: A failing audit write removes the new account again
    Given I am logged in as an Admin
    And the auth server is not available for the audit entry
    When I create a user "gate@example.com" as "gatekeeper"
    Then the new account is removed again and nothing is audited

  @unit
  Scenario: Without a configured site URL an invitation is not sent
    Given I am logged in as an Admin
    And the site URL is not configured
    When I invite "new@example.com" as "member"
    Then I see the error "siteNotConfigured" and no account or invitation is created

  @unit
  Scenario: The invitation link never comes from the request host in production
    When the admin Users page builds the invitation link in production
    Then no link is built from the request host

  @unit
  Scenario: An invited user chooses a password
    When an invited user without a password opens the finish-registration page
    Then the page asks for a password and its confirmation
    And mismatching passwords are refused
    And a user who signed up themselves is not asked for a password there

  @unit
  Scenario Outline: Non-admins cannot invite or create users
    Given I am logged in as a "<role>"
    When I call the invite action directly with "new@example.com" as "member"
    And I call the create action directly with "new@example.com" as "member"
    Then both requests are rejected as "unauthorized" and nothing is created

    Examples:
      | role       |
      | member     |
      | gatekeeper |

  @seed
  Scenario: The audit log is readable by admins only and never writable through the API
    Then the admin account can read the admin audit log
    And the member account cannot read the admin audit log
    And the member account cannot write to the admin audit log

  @seed
  Scenario: Only the server (service role) can write to the admin audit log
    Then the server can write an audit entry with the service role
    And anonymous visitors have no access to the admin audit log

  @seed
  Scenario: Profiles can carry the invitation marker
    Then the profiles table has the column "invited_at"
