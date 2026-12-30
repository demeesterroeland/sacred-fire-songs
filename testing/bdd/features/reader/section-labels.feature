# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: A section label is text, not a chord
  As someone reading a song without chords
  I want labels such as "[Chorus]" to stay visible as text
  So that the song is not taken for a chord sheet

  @unit
  Scenario: A bracketed section label is not a chord
    Given the versions "[Chorus]" with lyrics, "[Am]" with lyrics and "[am]" with lyrics
    Then only the version with "[Am]" has chords

  @e2e
  @scenario:validation-1-bracketed-section-label-stays-visible
  Scenario: A bracketed section label stays visible as text
    Given a version whose only brackets are section labels
    When I open that version
    Then there is no Chords switch and the label "Chorus" is shown

  @unit
  Scenario: Section labels are text, not chords
    Given a line that holds only "[Chorus]"
    Then the reader shows it as plain text, with chords on or off

  @unit
  Scenario: A real chord alone on a line stays a chord
    Given a line holding only "[B♭]" or "[C6/9]"
    Then it stays in the chord row
    And a line holding only "[am]", "[Hm]", "[Re]", "[Do]" shows as text
