# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: Sign In looks the same everywhere
  As a guest
  I want one Sign In button
  So that I recognise it

  @e2e
  @scenario:validation-2-every-sign-button-accent-primary
  Scenario: Every Sign In button is the accent primary button
    Given a guest on the song list
    Then the Sign In button in the header has the accent fill and the 6 px control radius
    And so does the Sign In button of the login form
