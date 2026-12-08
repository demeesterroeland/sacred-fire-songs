# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: Auto-scroll is offered only when the song does not fit
  As someone reading a song
  I want the play button only when there is something to scroll
  So that no control is there for nothing

  @unit
  Scenario: Auto-scroll is offered only when the end of the lyrics is below the fold
    Given a screen 800 px high
    When the end of the lyrics is 600 px from the top of the page
    Then auto-scroll is not offered
    When the end of the lyrics is 1500 px from the top of the page
    Then auto-scroll is offered

  @e2e
  @scenario:validation-1-auto-scroll-follows-size-lyrics
  Scenario: Auto-scroll follows the size of the lyrics and of the window
    Given a guest on a seeded song with chords on a 390 px wide phone
    When the window is tall enough for the whole song
    Then there is no play button
    When the window becomes short again
    Then the play button is back

  @unit
  Scenario: Lyrics behind the fixed bars count as below the fold
    Given a screen 466 px high with 112 px of fixed bars
    When the end of the lyrics is 450 px from the top of the page
    Then auto-scroll is offered

  @e2e
  @scenario:validation-1-padding-below-text-not-lyrics
  Scenario: Padding below the text is not lyrics
    Given a desktop window where the whole text is visible with 30 px to spare
    Then there is no play button

  @e2e
  @scenario:validation-1-focus-play-button-moves-larger
  Scenario: Focus on the play button moves to the larger text button when the song starts to fit
    Given the play button has focus on a song that runs below the fold
    When the window becomes tall enough for the whole song
    Then the play button is gone and focus is on the larger text button
    # Validation round 2 (item 11): the ⋮ menu always holds Share and the Screen stays on switch, so it no longer closes by itself.

  # Covered by a Vitest hook test (L3): testing/unit/tests/reader/useLyricsBelowFold.test.tsx
  @component
  Scenario: The fold follows the meta line on a desktop
    Given a desktop page that scrolls inside its main area
    When the meta line above the lyrics expands
    Then the lyrics are measured again

  @e2e
  @scenario:validation-2-opening-menu-does-not-stop
  Scenario: Opening the menu does not stop auto-scroll
    Given auto-scroll is running on a long song
    When I open the menu and press Faster
    Then the scroll keeps running at the new speed
