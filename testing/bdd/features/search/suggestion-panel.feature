# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: The search suggestions panel stays out of the way
  As someone searching on a phone or a desktop
  I want the suggestions to open and close without taking my place or my tap
  So that I reach the song I pressed

  @e2e
  @scenario:validation-1-search-suggestions-push-page-down
  Scenario: The search suggestions push the page down
    Given the song list on a phone
    When I focus the search field
    Then the suggestions are above the first song, not over it
    And Escape closes them and the list moves back up

  # Component test (jsdom): testing/unit/tests/components/search/searchFieldFocus.test.tsx
  @component
  Scenario: A press on a song under the open suggestions opens that song
    Given the suggestions are open and a press is down on a link outside them
    When focus moves to that link before the finger is lifted
    Then the suggestions are still open
    And they close on the click that follows

  @e2e
  @scenario:validation-1-pressing-song-below-open-suggestions
  Scenario: Pressing a song below the open suggestions opens that song, on a phone and on a desktop
    Given the song list with the suggestions open
    When I press and release a song that lies below the panel
    Then that song opens and the panel is closed

  @e2e
  @scenario:validation-1-opening-closing-suggestions-keeps-scroll
  Scenario: Opening and closing the suggestions keeps the scroll position of the page column
    Given a desktop window with the song list scrolled down
    When I open the suggestions and close them again
    Then the column is scrolled exactly as far as before and the panel was visible while open

  @e2e
  @scenario:validation-1-song-action-bar-does-not
  Scenario: The song action bar does not cover the suggestions on a low phone window
    Given a phone held sideways on a song page with a long search history
    When I scroll the open suggestions to their end
    Then the last category can be tapped

  @e2e
  @scenario:validation-1-right-click-song-closes-suggestions
  Scenario: A right-click on a song closes the suggestions once focus has left them
    Given the suggestions are open on the desktop song list
    When I right-click a song
    Then the suggestions close

  # Covered by Vitest component tests (L3): testing/unit/tests/components/search/searchFieldFocus.test.tsx
  @component
  Scenario: A still tap on empty space closes the suggestions on an iPhone
    Given the search suggestions are open
    When a finger lands and lifts on empty space without moving
    Then the suggestions close without a click
    But a tap on a song row waits for its click

  @component
  Scenario: A right-click on plain text closes the suggestions
    Given the search suggestions are open
    When I right-click on text outside them and focus leaves the field
    Then they close, and a right-click inside them does not close them
