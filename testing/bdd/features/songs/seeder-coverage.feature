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
      | seed   | a shape this draw used to miss          |
      | 0.002  | one of the keys                         |
      | 0.011  | "Pachamama" inside a longer title       |
      | 0.086  | a second version besides the anchor one |
      | 0.114  | the highest capo                        |
      | 0.7622 | a recording of the musician             |
