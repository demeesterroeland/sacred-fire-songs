# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: The Library pages look and count alike
  As a member
  I want the Library pages to behave the same
  So that I find my way in them

  @e2e
  @scenario:validation-2-library-floats-bottom-right
  Scenario: The Library "+" floats at the bottom right
    Given a member on the Library on a phone
    Then the "+" button is fixed at the bottom right, above the bottom bar
    And it stays in place when the page scrolls

  @e2e
  @scenario:validation-2-history-artists-shared-me-share
  Scenario: History, Artists and Shared with me share one heading size
    Given a member on each of the three Library sub-pages
    Then their headings have the same font size

  @e2e
  @scenario:validation-2-your-recordings-card-true
  Scenario: The Your recordings card is true
    Given a member on the Library
    Then the card reads "Your recordings" and counts recordings, with public and private
    And it does not say songs or private practice
