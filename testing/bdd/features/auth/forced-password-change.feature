# Sacred Fire Songs – Forced password change after a one-time password (Story 3.6.10, issue #719)
# Version: 1.0 | Date: Dec 6, 2026
#
# Layering:
#   @unit – steps in testing/bdd/steps/auth/forced-password-change.steps.ts drive lib/admin/inviteUser.ts,
#           lib/admin/regenerateOtp.ts, lib/auth/changePassword.ts and lib/auth/forcedPasswordChange.ts (the proxy
#           rule) against an in-memory auth server that behaves like the real one (checked by the @seed scenarios);
#           mirrored by Vitest in testing/unit/tests/lib/auth/, testing/unit/tests/lib/supabase/proxyForcedPasswordChange.test.ts
#           and testing/unit/tests/app/auth/updatePasswordRoute.test.ts.
#   @seed – the same code against the real local auth server. Needs SUPABASE_SECRET_KEY and the local
#           NEXT_PUBLIC_SUPABASE_*_DEV variables; the users they create are removed again.

@forcedPassword
Feature: Forced password change after a one-time password
  As an Admin, I want a person I gave a one-time password to choose their own password first,
  so that nobody else keeps knowing it.

  @unit
  Scenario: First sign-in with the one-time password
    Given an admin created the user "mia@sfs.example" with a one-time password
    When the user signs in with the one-time password
    Then they are sent to "Choose a new password" before anything else
    And every other page redirects there until they have changed it

  @unit
  Scenario: Nothing but the password change works until it is done
    Given an admin created the user "mia@sfs.example" with a one-time password
    When the user signs in with the one-time password
    Then server actions, other API calls and the data API are refused for them
    But the password page, its endpoint and signing out still work

  @unit
  Scenario: After the change
    Given an admin created the user "mia@sfs.example" with a one-time password
    And the user signs in with the one-time password
    When the user sets a new password
    Then they reach the app and are still signed in
    And the one-time password no longer works
    And the new password works

  @unit
  Scenario: The one-time password is not accepted as the new password
    Given an admin created the user "mia@sfs.example" with a one-time password
    And the user signs in with the one-time password
    When the user sets the one-time password as the new password
    Then the change is refused with "samePassword"
    And they still must choose a new password

  @unit
  Scenario: A failed save keeps everything as it was and the retry works
    Given an admin created the user "mia@sfs.example" with a one-time password
    And the user signs in with the one-time password
    When the auth server fails while saving the new password
    Then the change is refused with "failed"
    And the one-time password still works and they still must choose a new password
    When the user sets a new password
    Then they reach the app and are still signed in

  @unit
  Scenario: Resetting the password by e-mail also ends the forced change
    Given an admin created the user "mia@sfs.example" with a one-time password
    And the user opens a password-reset link instead of signing in
    When the user sets a new password
    Then they reach the app and are still signed in
    And the one-time password no longer works

  @unit
  Scenario: A regenerated one-time password must be changed too
    Given an admin created the user "mia@sfs.example" with a one-time password
    And the user signs in with the one-time password
    And the user sets a new password
    When an admin regenerates the one-time password for the user
    Then the user's next request redirects to "Choose a new password"
    And the new password no longer works

  @unit
  Scenario: Invited users are not affected
    Given an admin invited the user "ola@sfs.example" by e-mail
    And the invited user chose a password while registering
    Then they are never sent to "Choose a new password"

  @unit
  Scenario: Without the secret key nothing is changed and the reason is clear
    Given an admin created the user "mia@sfs.example" with a one-time password
    And the user signs in with the one-time password
    And the server has no secret key
    When the user sets a new password
    Then the change is refused with "notConfigured"
    And the one-time password still works and they still must choose a new password

  @unit
  Scenario: A password check that cannot be answered changes nothing
    Given an admin created the user "mia@sfs.example" with a one-time password
    And the user signs in with the one-time password
    And the auth server cannot compare passwords right now
    When the user sets a new password
    Then the change is refused with "unavailable"
    And the one-time password still works and they still must choose a new password

  @unit
  Scenario: A password longer than 72 bytes is refused with a clear answer
    Given an admin created the user "mia@sfs.example" with a one-time password
    And the user signs in with the one-time password
    When the user sets a password of 37 accented letters
    Then the change is refused with "tooLong"
    And the one-time password still works and they still must choose a new password

  @unit
  Scenario: A flagged person who opens the password page without the notice gets it
    Given an admin created the user "mia@sfs.example" with a one-time password
    When the user signs in with the one-time password
    Then opening "/auth/update-password" redirects to the same page with the notice

  @unit
  Scenario: Only the signed-in person can change a password, and never someone else's
    Given an admin created the user "mia@sfs.example" with a one-time password
    When a caller who is not signed in sets a new password
    Then the change is refused with "unauthenticated"
    And the one-time password still works and they still must choose a new password

  @seed
  Scenario: First sign-in and the change on the real auth server
    Given an admin created the user "forced-first@sfs.example" with a one-time password
    When the user signs in with the one-time password
    Then they are sent to "Choose a new password" before anything else
    When the user sets a new password
    Then they reach the app and are still signed in
    And the one-time password no longer works
    And the new password works

  @seed
  Scenario: The real auth server would accept the one-time password as the new one, so the server refuses it
    Given an admin created the user "forced-same@sfs.example" with a one-time password
    And the user signs in with the one-time password
    When the user sets the one-time password as the new password
    Then the change is refused with "samePassword"
    And the one-time password still works and they still must choose a new password

  @seed
  Scenario: A regenerated one-time password on the real auth server
    Given an admin created the user "forced-regen@sfs.example" with a one-time password
    And the user signs in with the one-time password
    And the user sets a new password
    When an admin regenerates the one-time password for the user
    Then the user's next request redirects to "Choose a new password"
    And the new password no longer works

  @seed
  Scenario: Invited users are not flagged on the real auth server
    Given an admin invited the user "forced-invited@sfs.example" by e-mail
    And the invited user chose a password while registering
    Then they are never sent to "Choose a new password"
