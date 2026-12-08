# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: One menu on the song page
  As someone reading a song
  I want one menu with sharing, the reading tools and the screen switch
  So that I never search for a control

  @e2e
  @scenario:validation-2-screen-stays-switch
  Scenario: Screen stays on is a switch
    Given a guest on a song page whose browser supports the screen wake lock
    Then the switch in the menu is on
    When I turn it off
    Then the wake lock is released and the choice is kept after a reload

  @e2e
  @scenario:validation-2-overflow-menu
  Scenario: One overflow menu
    Given a guest on a song page
    Then there is one menu button
    And the menu holds Share, the reading tools and the Screen stays on switch
    And Escape closes it and focus returns to its button
