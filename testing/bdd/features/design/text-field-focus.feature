# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: A text field has one focus cue
  As someone filling in a form
  I want one clear mark on the field that has focus
  So that I always see where I am typing

  @e2e
  @scenario:validation-1-text-field-shows-focus-cue
  Scenario: A text field shows one focus cue
    Given the New Playlist page
    When the name field has focus
    Then it shows a 2 px accent underline and no focus box
    And a boxed text field shows the 2 px focus outline and no ring on top of it

  @e2e
  @scenario:validation-1-field-has-focus-cue
  Scenario: A field has one focus cue
    Given the tag field of Search options, the artist field and the key, capo and tuning selects
    When each has focus
    Then it shows the 2 px outline once, with no ring and no border change on top
