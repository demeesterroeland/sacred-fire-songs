# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: One word for each thing
  As someone using the app
  I want one word for recordings and one for favourites
  So that I know they are the same things everywhere

  @unit
  Scenario: The favourite toasts use the word of the user menu
    Then in every language but Runasimi the favourite toasts name the favourites like the user menu does

  @unit
  Scenario: One noun, "recording", and one verb, "Record", in every language
    Given every interface language
    Then no string says "take" or the old word for it
    And the recorder toggle has the same label as the Practice tab

  @unit
  Scenario: One term for saved songs
    Given every interface language
    Then the heart on the song page uses the word of the user menu's "Your Favorites"
