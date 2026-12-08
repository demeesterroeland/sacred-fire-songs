# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: Terms and Privacy name who runs the server
  As someone signing up
  I want real Terms and Privacy pages
  So that I know who keeps my data

  @unit
  Scenario: The operator's details come from the server environment
    Given the operator variables are not set
    Then the operator is empty and the page says no contact details are configured
    Given OPERATOR_NAME is "Example Songs Circle" and OPERATOR_CONTACT_EMAIL is "privacy@example.org"
    Then the operator has that name and that email

  @e2e
  @scenario:validation-2-terms-privacy-real-pages-draft
  Scenario: Terms and Privacy are real pages with a Draft note
    Given a guest on the sign-up page
    When I open the Terms link and the Privacy link
    Then each page is a real page with a Draft note and a "Who runs this server" section
