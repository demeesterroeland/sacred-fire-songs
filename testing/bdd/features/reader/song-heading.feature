# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: The song page heading is complete and quiet
  As someone opening a song
  I want the whole title, each author and tag once, and one accent button
  So that the page reads at a glance

  @e2e
  @scenario:validation-1-expanded-meta-line-shows-each
  Scenario: The expanded meta line shows each author and tag once, as underlined links
    Given a seeded song with an author and tags
    When I expand the meta line
    Then the author and every tag appear once, as links that are underlined without hover
    And the chevron collapses the list again

  @e2e
  @scenario:validation-2-full-title-wraps-phone
  Scenario: The full title wraps on a phone
    Given a guest on a song with a very long title on a phone
    Then the full title wraps at the top of the page
    And the truncated title in the sticky bar is hidden
    When I scroll past the title
    Then the truncated title shows in the sticky bar with an ellipsis

  @e2e
  @scenario:validation-2-song-buttons-desktop-neutral-practice
  Scenario: Song buttons on a desktop are neutral, Practice is the one accent
    Given an admin on a song page on a 1440 px desktop
    Then Practice has the accent fill
    And Delete and Edit use neither the accent nor the danger colour
    And the delete confirmation is where the danger colour appears
