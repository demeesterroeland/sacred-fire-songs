# Sacred Fire Songs – Artist creation on song save
# Version: 1.0 | Date: Dec 6, 2026
#
# Living Gherkin description of how saving a song finds or creates its artists
# (Story 7.1.12 / D1.5, #751). The artists of a song are sub-categories of the
# "Artists" group; public.fn_ensure_artist_categories finds each one by its
# normalised name (case and spacing ignored, accents kept) or creates it.
#   @seed – Cucumber steps in testing/bdd/steps/songs/artist-creation.steps.ts
#           running as the real database roles (anon / authenticated with
#           auth.uid()) against the local Supabase database (DATABASE_URL).
#           Writes run in a rolled-back transaction.
#
# Run: npm run test:bdd:seed
#
# Changelog
#   1.0 – Dec 6, 2026 – Initial catalogue (Story 7.1.12, #751).

@story-7.1.12 @artistCreation
Feature: Every artist added to a song is saved
  As a Contributor
  I want every artist I add to be saved, also when a similar name exists
  So that no artist silently disappears from a song

  Background:
    Given the member owns a song without artists

  Rule: Artist names match literally, ignoring only case and spacing

    @seed
    Scenario: Wildcards are literal
      Given the artists "A_B" and "AxB"
      When the member saves the song with the artist "A_B"
      Then the song lists exactly the artist "A_B"
      And the artist "AxB" is not linked to the song

    @seed
    Scenario: A percent sign does not match another artist
      Given the artist "Cari El" exists
      When the member saves the song with the artist "Cari%"
      Then the song lists exactly the artist "Cari%"
      And the artist "Cari El" is not linked to the song

    @seed
    Scenario: The same name in other capitals or spacing is the existing artist
      Given the artist "Cari El" exists
      When the member saves the song with the artist "cari   EL"
      Then the song lists exactly the artist "Cari El"
      And there is still one artist named like "Cari El"

  Rule: A new artist always gets its own stable slug

    @seed
    Scenario: A similar name does not drop the artist
      Given the artist "Jose" exists with the slug "artist-jose"
      When the member saves the song with the artist "José"
      Then the song lists exactly the artist "José"
      And the artist "Jose" is not linked to the song
      And the new artist's slug starts with "artist-jose-"

    @seed
    Scenario: A name without Latin letters gets a slug from its name
      When the member saves the song with the artist "Иван Купала"
      Then the song lists exactly the artist "Иван Купала"
      And the new artist's slug is the same when the name is saved again

  Rule: Only signed-in contributors create artists

    @seed
    Scenario: A guest cannot create artists
      When a guest asks for the artist "Guest Artist"
      Then the request is refused
