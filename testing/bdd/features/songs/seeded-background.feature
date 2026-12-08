# Sacred Fire Songs – the Background of song.feature (#879).
# Its steps check the seeded database for @seed scenarios, so a database without the seed fails there, with the name
# of what is missing. Each example changes the database inside a transaction that is rolled back.

Feature: The Background notices a database that is not seeded

  @seed @story-879
  Scenario Outline: The Background fails and names what is missing
    Given a seeded database <change>
    When the Background of song.feature is checked
    Then the Background check fails and names "<missing>"

    Examples:
      | change                               | missing                                         |
      | without the gatekeeper account       | gatekeeper@sfs.example                          |
      | where the musician is only a member  | expert@sfs.example has role member, not expert  |
      | without the category "Nature"        | Nature                                          |
      | without the anchor song "Test Song"  | Test Song                                       |
      | with only 79 songs                   | 79 songs, expected at least 80                  |

  @seed @story-879
  Scenario: The Background passes on the seeded database
    When the Background of song.feature is checked
    Then the Background check passes
