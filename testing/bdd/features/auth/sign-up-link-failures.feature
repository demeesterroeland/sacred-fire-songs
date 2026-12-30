@story-715
Feature: A sign-up link that cannot sign you in leads to sign-in
  As a new member
  I want to hear that I can probably sign in
  So that a second click or another browser is not a dead end

  @unit
  Scenario: The link was opened in a browser that did not sign up
    Given a sign-up link whose code cannot be exchanged in this browser
    When the error page words it
    Then it says the address may already be confirmed
    And it says to try signing in

  @unit
  Scenario: The link was opened twice
    Given a sign-up link that is already used or expired
    When the error page words it
    Then it says the link has expired or was already used
    And it says to try signing in first

  @unit
  Scenario: A made-up code never claims a confirmed address
    Given a sign-up error page address with a reason nobody knows
    When the error page words it
    Then it says the address may already be confirmed
    And it does not say the address is confirmed
