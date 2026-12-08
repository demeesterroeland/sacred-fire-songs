# Sacred Fire Songs – Admin role change (Story 3.6.4, issue #277)
# Version: 1.0 | Date: Dec 5, 2026
#
# Living Gherkin description of how an admin changes a user's role (Epic 3.6 #257 / Story 3.6.4 #277).
# Same layering as testing/bdd/features/admin/admin-users.feature:
#   @unit – Cucumber steps in testing/bdd/steps/admin/admin-user-roles.steps.ts driving lib/admin/roleChange.ts and
#           lib/admin/userQueries.ts against the in-memory Supabase double (testing/support/fakeSupabase.ts);
#           mirrored by vitest in testing/unit/tests/app/actions/adminRoleChange.test.ts and adminUserRoleControl.test.tsx.
#   @seed – steps against the local Supabase database (admin_set_user_role, admin_audit_log, RLS). Writes run
#           in a rolled-back transaction.
#   @e2e  – Playwright spec testing/e2e/tests/admin/user-roles.spec.ts. It only reads: it never changes a seeded
#           account's role, so the desktop and mobile projects cannot disturb each other or other specs.
#
# Run: npm run test:bdd:unit, npm run test:bdd:seed, npx playwright test testing/e2e/tests/admin/user-roles.spec.ts
#
# Notes
#   - "Takes effect on the next request": the role is read from profiles on every request (no role claim
#     in the session token), so the new permissions apply as soon as the database row changes.
#   - "Active admin" means not suspended. Until Story 3.6.3 adds profiles.status every admin is active;
#     the guard already reads the status when the column exists.
#
# Changelog
#   1.0 – Dec 5, 2026 – Initial catalogue for Story 3.6.4 acceptance criteria.

@adminRoles
Feature: Admin changes a user's role
  As an Admin, I want to change a user's role (Member, Musician/Expert, Gatekeeper, Admin),
  so that I can grant or withdraw permissions as community responsibilities change.

  Background:
    Given the seeded test accounts exist
      | role       | email                  | profile role |
      | admin      | admin@sfs.example      | admin        |
      | musician   | expert@sfs.example     | expert       |
      | member     | member@sfs.example     | member       |
      | gatekeeper | gatekeeper@sfs.example | gatekeeper   |

  Rule: An admin can change another user's role and the change is audited

    @seed @adminRoles
    Scenario: Change a user's role
      When the admin changes the role of the member to "gatekeeper"
      Then the member's role is "gatekeeper"
      And the member gets gatekeeper permissions on the next request
      And the audit log records the old role "member", the new role "gatekeeper", the admin and a timestamp

    @seed @adminRoles
    Scenario: Choosing the role a user already has changes nothing
      When the admin changes the role of the member to "member"
      Then the member's role is "member"
      And the audit log has no entry for the member

    @seed @adminRoles
    Scenario: The role of the member can be withdrawn again
      Given the admin changed the role of the member to "gatekeeper"
      When the admin changes the role of the member to "member"
      Then the member's role is "member"
      And the audit log for the member holds both changes: "member" to "gatekeeper" and "gatekeeper" to "member"

    @e2e @adminRoles
    @scenario:admin-user-roles-cancelling-confirmation-changes-nothing
    Scenario: Cancelling the confirmation changes nothing
      Given I am logged in as the admin and viewing the details of the member
      When I select the role "Gatekeeper" and cancel the dialog
      Then the role is still "Member" and nothing is written to the audit log

  Rule: Guards keep the community from losing its admins

    @seed @adminRoles
    Scenario: An admin cannot change their own role
      When the admin changes their own role to "member"
      Then the request is rejected with "You cannot change your own role"
      And the admin's role is "admin"

    @e2e @adminRoles
    @scenario:admin-user-roles-role-selector-disabled-admins-own
    Scenario: The role selector is disabled on the admin's own page
      Given I am logged in as the admin
      When I view my own details
      Then the role selector is disabled

    # The scenario lets a suspended admin count as caller (fn_is_admin() made role-only and fn_is_suspended()
    # false inside the rolled-back transaction), so the guard is proven on its own, whatever the status rules are.
    @seed @adminRoles
    Scenario: The last active admin keeps the admin role
      Given the musician is a second admin and the admin account is suspended
      When the admin changes the role of the musician to "member"
      Then the request is rejected with "At least one active admin is required"
      And the musician's role is "admin"

    @seed @adminRoles
    Scenario: A plain profile update can no longer change a role
      When the admin updates the role of the member with a plain profile update
      Then the request is rejected with "This profile field cannot be changed"
      And the member's role is "member"

  Rule: Only admins change roles and read the audit log

    @seed @adminRoles
    Scenario Outline: A <caller> cannot change roles through the database function
      When the <caller> calls the role change for the member with "admin"
      Then the request is rejected with "Only admins can change roles"
      And the member's role is "member"

      Examples:
        | caller     |
        | member     |
        | gatekeeper |
        | musician   |

    @seed @adminRoles
    Scenario: The audit log is visible to admins only
      Given the admin changed the role of the member to "gatekeeper"
      Then the admin can read the audit log entry of the member
      And the member, the gatekeeper and the musician cannot read any audit log entry

    @seed @adminRoles
    Scenario: Nobody writes the audit log through the API
      Then the admin cannot insert, update or delete an audit log entry directly

    @unit @adminRoles
    Scenario Outline: Database refusals become reasons the screen can translate
      When the database refuses the role change with code "<code>" and message "<message>"
      Then the role change reports the reason "<reason>"

      Examples:
        | code  | message                              | reason     |
        | 42501 | Only admins can change roles         | forbidden  |
        | P0001 | You cannot change your own role      | self       |
        | P0001 | At least one active admin is required | last_admin |
        | P0002 | User not found                       | not_found  |
        | 22P02 | invalid input value for enum         | invalid    |

    @unit @adminRoles
    Scenario: The history of a user lists role changes newest first
      Given the audit log of the member holds two role changes by the admin
      When the admin opens the details of the member
      Then the history shows the newest change first with the admin's name
      And a non-admin cannot read the history

    @e2e @adminRoles
    @scenario:admin-user-roles-details-page-shows-history-section
    Scenario: The details page shows the history section
      Given I am logged in as the admin and viewing the details of the member
      Then I see the "History" section
