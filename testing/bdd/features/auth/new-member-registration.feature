@story-845
Feature: New members always finish their registration
  As a new member
  I want to be asked for my name once
  So that others do not see me as an unnamed member

  @unit
  Scenario: Sign-up with a return page
    Given a guest signed up from "/songs/abc"
    When they open the confirmation link
    Then they are asked for their name first
    And after saving it they are on "/songs/abc"

  @unit
  Scenario: Sign-up that started on an admin page
    Given a guest signed up from "/admin/users"
    When they open the confirmation link
    Then they are asked for their name first
    And after saving it they are on "/"

  @unit
  Scenario: Confirmed, but the link did not sign them in
    Given a new member whose address is confirmed and who has no name yet
    When they sign in with their password on the way to "/songs/abc"
    Then they are asked for their name
    And after saving it they are on "/songs/abc"

  @unit
  Scenario: Existing member with a name
    Given a member with a name
    When they sign in with their password on the way to "/songs/abc"
    Then they are not asked for their name and are on "/songs/abc"

  @unit
  Scenario: Invited member who chose a password after a one-time password
    Given an invited member without a name who got a one-time password
    When they choose their own password
    Then the name step does not ask them for a password

  @unit
  Scenario: Invited member who chose a password with "Forgot password"
    Given an invited member without a name who asked for a password reset
    When they choose their own password
    Then the name step does not ask them for a password

  @unit
  Scenario: A member asked at sign-in is not welcomed as new
    Given a new member whose address is confirmed and who has no name yet
    When they sign in with their password on the way to "/songs/abc"
    Then the name step only says that the name is missing

  @unit
  Scenario: Signing in again after a forced password change keeps the return page
    Given a member with a name
    When they sign in with their password on the way to "/auth/continue?next=/songs/abc"
    Then they are not asked for their name and are on "/songs/abc"
