# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: Drafts and favourites are my own
  As an admin who can read every row
  I want counts and lists of my own drafts and favourites
  So that other people's work does not appear as mine

  @e2e
  @scenario:validation-2-my-drafts-counts-only-my
  Scenario: The Drafts count counts only my own drafts, also for an admin
    Given an admin who owns some drafts while others own more
    Then the Drafts count on Home counts only the admin's own
    And the smart playlists page has no "My Drafts" card

  @e2e
  @scenario:validation-2-my-drafts-opens-drafts-counts
  Scenario: The Drafts link opens the drafts it counts
    Given an admin who owns some drafts while others own more
    When they open the Drafts link on Home
    Then the list shows exactly the admin's own drafts

  @unit @e2e
  @scenario:validation-2-admin-sees-their-own-favourites
  Scenario: An admin sees their own favourites
    Given several members have a "My Favorites" playlist that an admin can read
    When the admin opens the favourites list
    Then the list, the hearts and the counts are the admin's own favourites
