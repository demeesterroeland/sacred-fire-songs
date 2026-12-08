# Pending-scenario ratchet acceptance specification (Chore 10.1.16, #799).
# The baseline is 0, so strict mode is on. The "ci" profile stays non-strict: it
# also holds @ci-contract specs of work that is not built yet and has no baseline.

Feature: Pending BDD scenarios only go down

  @story-10.1.16 @ci-contract
  Scenario: A new pending scenario fails CI
    Given the pending baseline for the "unit" profile is 47
    When a change makes 48 "@unit" scenarios pending
    Then the bdd job fails and names the new pending scenario

  @story-10.1.16 @ci-contract
  Scenario: Strict mode once the baseline is zero
    Given the pending baseline is 0 for every profile
    Then every profile in "cucumber.json" sets "strict" to true, except "ci"
