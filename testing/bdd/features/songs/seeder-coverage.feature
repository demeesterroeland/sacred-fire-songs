# Sacred Fire Songs – the random seeder (scripts/db/random-seeder.mjs), Chore 10.1.16 (#799).
# song.feature lists the shapes the seeded database must hold; this keeps them true at the default size of 80 songs,
# whatever the random draws are. Each example reseeds inside a transaction that is rolled back.

Feature: A small seed keeps every listed song shape

  @seed @story-10.1.16
  Scenario Outline: Reseeding with 80 songs from a fixed random seed
    Given the songs are seeded again with 80 songs from random seed <seed>
    Then seeded songs use keys including "Am", "Em", "C", "G", "D", "Dm", "F", "A", "E", "Bm", "F#m", "Gb", "Bb", "C#m" and no key
    And capos range from 0 to 5 and some content carries a "{capo:}" directive
    And some songs have a second version such as "Temazcal version", "Live version" or "Capo version"
    And titles containing "Pachamama" both alone and inside longer titles
    And recordings exist for the member, the admin, the musician and the gatekeeper

    Examples:
      | seed   | a shape this draw misses if not forced  |
      | 0.0002 | one of the keys                         |
      | 0.0008 | "Pachamama" inside a longer title       |
      | 0.0029 | a second version besides the anchor one |
      | 0.0036 | the highest capo                        |
      | 0.0021 | a recording of the musician             |

  # The shares of song.feature, on a sample large enough to notice a wrong probability: at 80 or 200 songs the
  # tolerance is too wide to tell 5% drafts from 15%.
  @seed @story-10.1.16
  Scenario Outline: A large seed follows the intended shares
    Given the songs are seeded again with 1000 songs from random seed <seed>
    Then about 15% of the randomly generated songs are private drafts
    And about half of the randomly generated songs have 2 to 5 takes, about 30% have exactly one and about 20% have none
    And songs carry between 1 and 5 tags, normally distributed around 3
    And about 38% of the randomly generated songs with tags carry exactly 3
    And a few songs, at most about one in twenty, carry no tag at all

    Examples:
      | seed |
      | 0.1  |
      | 0.5  |
