# Version: 1.0 | Date: Dec 6, 2026
# Changelog
# 1.0 | Dec 6, 2026 | Story 6.1.43 (#770): remember preferred sign-in mode (password vs magic link) in a cookie when toggled.
@story-6.1.43
Feature: Remember preferred sign-in mode via cookie
  As a User who signs in with email and password
  I want the login page to remember when I switch to password mode
  So that future sign-ins open in password mode automatically while new visitors still default to Magic Link

  @unit
  Scenario: New visitor defaults to Magic Link
    Given no login mode cookie is set
    Then the resolved login mode is "magic-link"

  @unit
  Scenario: Switching to password mode sets the cookie
    When the user switches the login mode to "password"
    Then the serialized cookie sets "sfs_login_mode" to "password" with SameSite=Lax and one-year max age
    And reading that cookie resolves the login mode as "password"

  @unit
  Scenario: Switching back to magic link updates the cookie
    Given the cookie sets "sfs_login_mode" to "password"
    When the user switches the login mode to "magic-link"
    Then the serialized cookie sets "sfs_login_mode" to "magic-link"
    And reading that cookie resolves the login mode as "magic-link"

  @unit
  Scenario: Unrecognized cookie values fall back to Magic Link
    Given the cookie sets "sfs_login_mode" to "unknown-mode"
    Then the resolved login mode is "magic-link"
