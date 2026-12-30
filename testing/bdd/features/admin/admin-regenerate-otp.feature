# Sacred Fire Songs – Admin regenerates a one-time password for an existing user (Story 3.6.11, issue #766)
# Version: 1.0 | Date: Dec 6, 2026
#
# Layering:
#   @unit – steps in testing/bdd/steps/admin/admin-regenerate-otp.steps.ts drive lib/admin/regenerateOtp.ts
#           with an in-memory admin client; mirrored by testing/unit/tests/lib/admin/regenerateOtp.test.ts.
#   @seed – verifies against the local Supabase database (rolled-back transaction) that otp_regenerated
#           audit entries can be written with the service role and read only by admins.

@adminRegenerateOtp
Feature: Admin regenerates a one-time password for an existing user
  As an Admin, I want to regenerate a one-time password for an existing active user,
  so that someone who lost access can sign in again without deleting their account.

  @unit
  Scenario: Regenerate a one-time password for an existing active user
    Given an admin session is active for OTP regeneration
    And an existing active user "mia@example.com"
    When the admin regenerates the one-time password for that user
    Then a strict one-time password is returned once and replaces the previous password
    And the OTP audit log records "otp_regenerated" without storing the password

  @unit
  Scenario: Guards prevent self-reset, suspended targets, and non-admin callers
    Given an admin session is active for OTP regeneration
    And an existing suspended user "blocked@example.com"
    When the admin tries to regenerate a one-time password for themselves
    Then OTP regeneration is refused with "self" and no password is changed
    When the admin tries to regenerate a one-time password for the suspended user
    Then OTP regeneration is refused with "suspended" and no password is changed
    Given a non-admin session is active for OTP regeneration
    When that caller tries to regenerate a one-time password for an existing active user
    Then OTP regeneration is refused with "unauthorized" and no password is changed

  @seed
  Scenario: Audit log records otp_regenerated entries for admins only
    Then the server can record an otp_regenerated audit entry with the service role
    And the admin account can read the admin audit log
    And the member account cannot read the admin audit log
