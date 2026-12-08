# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: A version of a song has its own address
  As someone sharing a song
  I want the address to hold the version I am looking at
  So that the person who opens it sees the same version

  @unit
  Scenario: A version has its own link, the first version has the clean one
    Given a song page without parameters
    When I switch the page to the second version
    Then the address ends in "?version=v2"
    When I switch the page to the first version
    Then the address has no parameters

  @e2e
  @scenario:validation-2-switching-version-replaces-address-place
  Scenario: Switching version replaces the address in place and Share shares it
    Given a guest on a song with two versions
    When I choose the second version
    Then the address holds the version and the history has no extra entry
    And Share copies that link
    And opening the link shows that version

  @unit @e2e
  @scenario:validation-2-version-switch-drops-recording-link
  Scenario: A version switch drops the recording link
    Given a song opened with a recording link
    When I switch to another version
    Then the address holds the version and no recording
    And a reload shows that version
