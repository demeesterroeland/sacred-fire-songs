# Sacred Fire Songs – Dialogs stay usable when the page's DOM order changes (issue #844)
#
# A password manager extension moves elements around at the end of <body> to keep its own menu last. A dialog
# whose overlay and content are two children of <body> then ends up under its own overlay.
#
# Layering:
#   @unit – steps in testing/bdd/steps/design/dialog-stacking.steps.ts check the rule in the sources (the content
#           is rendered inside its overlay); rendered tests: testing/unit/tests/components/ui/dialogStacking.test.tsx.
#   @e2e  – testing/e2e/tests/admin/invite-flow.spec.ts, in a real browser.

Feature: Dialogs stay usable when the page's DOM order changes
  As an Admin with a password manager, I want to type in a dialog so that I can invite users.

  @unit
  Scenario Outline: The content of a modal layer is rendered inside its overlay
    Given the source of "<file>"
    Then its overlay wraps its content

    Examples:
      | file                           |
      | components/ui/dialog.tsx       |
      | components/ui/bottom-sheet.tsx |

  @unit
  Scenario: No component renders a modal overlay beside its content
    Then every Radix dialog in "app" and "components" wraps its content in its overlay

  @e2e @scenario:844-content-above-overlay
  Scenario: The dialog content is above its overlay
    Given the "Invite user" dialog is open
    When a browser extension moves the dialog content in front of the overlay in the page body
    Then the dialog content is still shown above the overlay
    And typing in the e-mail field works and the dialog stays open

  @e2e @scenario:844-click-outside-closes
  Scenario: Clicking outside still closes the dialog
    Given the "Invite user" dialog is open
    When the admin clicks outside the dialog
    Then the dialog closes
