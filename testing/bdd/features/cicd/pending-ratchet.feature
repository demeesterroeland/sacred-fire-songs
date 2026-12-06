# Pending-scenario ratchet acceptance specification (Chore 10.1.16, #799).
# "Strict mode once the baseline is zero" from the issue is not a scenario yet:
# it applies when the burn-down ends (see testing/README.md).

Feature: Pending BDD scenarios only go down

  @story-10.1.16 @ci-contract
  Scenario: A new pending scenario fails CI
    Given the pending baseline for the "unit" profile is 47
    When a change makes 48 "@unit" scenarios pending
    Then the bdd job fails and names the new pending scenario
