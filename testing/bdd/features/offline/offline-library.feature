# Sacred Fire Songs – Offline library behaviour catalogue
# Version: 1.2 | Date: Dec 30, 2026
#
# Living Gherkin specification of Epic 4.3 (#357): a signed-in musician keeps
# their whole text library (songs, setlists, favourites, recently viewed) on the
# device in IndexedDB and can read it without any network. Offline the app is
# read-only; media shows a "Not available offline" notice. Covers Story 4.3.1
# (#20) and Stories 4.3.3 to 4.3.8 (#359 to #364). Story 4.3.2 (#358) is this
# spec and its test harness.
#
# None of these scenarios is built yet, except when it carries @unit or @e2e. A
# scenario that still waits for its story carries @wip and the layer it is planned for:
#   @planned-unit – becomes @unit: Cucumber steps in testing/bdd/steps/offline, mirrored
#           by vitest in testing/unit/tests/lib/offline. IndexedDB runs in Node with
#           fake-indexeddb (testing/bdd/support/offlineLibraryHarness.ts, a fresh
#           database per scenario); public/sw.js runs in a Node vm sandbox
#           (testing/bdd/support/offlineHarness.ts): no browser, milliseconds.
#   @planned-e2e  – becomes @e2e with a @scenario:<id>, linked by a Playwright spec in
#           testing/e2e/tests/offline (Story 4.3.8).
#
# Why not @unit or @e2e right away: the unit profile is strict, its pending baseline is
# empty, and every @e2e scenario needs a Playwright test (testing/test-rules.md). The
# story that builds a scenario replaces @wip and the planned tag by the real one, in
# the same commit as its steps; from then on it runs in the CI bdd job.
#
# npm run test:bdd:offline-library lists the scenarios of the epic, planned ones
# included. That profile is strict too, so it fails while a scenario is pending: that
# is the remaining work, not a defect. For one story add: -- --tags @story-4.3.3
#
# Changelog
#   1.0 – Nov 4, 2026 – Initial catalogue for Epic 4.3 (#357), Story 4.3.2 (#358).
#   1.1 – Nov 15, 2026 – Merge of develop (#606): the step `When I open "/songs"` is now `When I open the song list "/songs"`,
#                        because develop's generic step `I open {string}` made the pending stand-in ambiguous.
#   1.2 – Dec 30, 2026 – Merge of develop (#357): moved to testing/bdd/features/offline; unbuilt scenarios are tagged
#                        @planned-unit or @planned-e2e, because develop refuses pending @unit and unproven @e2e scenarios.

@offline-library
Feature: Offline library
  A signed-in musician opens the installed app without any network and still has
  their whole text library: songs with all versions, setlists with order and
  transposition, favourites and recently viewed. The copy belongs to one user,
  is built while online and is wiped on sign-out, user switch and when Offline
  Mode is turned off. Online, the app behaves exactly as before.

  # ---------------------------------------------------------------------------
  # Story 4.3.1 (#20) – Setlists offline
  # ---------------------------------------------------------------------------

  @wip @planned-unit @offline-library @story-4.3.1
  Scenario: Offline access to a setlist
    Given I have previously viewed "Full Moon Setlist" while online
    And I am currently disconnected from the internet
    When I navigate to "Full Moon Setlist"
    Then the setlist and its songs should load from the cache
    And I should see an "Offline Mode" indicator

  # ---------------------------------------------------------------------------
  # Story 4.3.3 (#359) – Local library store
  # ---------------------------------------------------------------------------

  @unit @offline-library @story-4.3.3
  Scenario: Library copy is scoped to one user
    Given the local library belongs to user "A"
    When the store is opened for user "B"
    Then the store is wiped before anything is written or read for "B"

  @unit @offline-library @story-4.3.3
  Scenario: Reading the library
    Given a stored library with songs, categories, playlists with items, favourite ids and recently viewed ids
    When the offline UI asks for songs, a song by id, playlists or a playlist by id
    Then it gets the list-card shape (as produced by mapCompositionToSong) for lists
    And the detail shape the song page reads (SONG_SELECT: versions, sources, translations) for a song by id
    And a playlist returns its items in order_index order with transposition overrides

  @unit @offline-library @story-4.3.3
  Scenario: Provenance and translations are stored with the song
    Given a stored song with versions from different songbooks and a translation
    When the offline UI asks for the song by id
    Then each version carries its songbook, page, compiler, key, capo and beats
    And the translations of the song are available for the language switch

  @unit @offline-library @story-4.3.3
  Scenario: Wiping the library store
    Given a stored library with songs, categories, playlists with items, favourite ids and recently viewed ids
    When the library is wiped
    Then all object stores and the meta record are empty

  @unit @offline-library @story-4.3.3
  Scenario: Schema upgrade discards the old copy
    Given a library stored with an older schema version
    When the app opens the store with a newer schema version
    Then the old copy is discarded and a full sync is requested

  # ---------------------------------------------------------------------------
  # Story 4.3.4 (#360) – Sync engine and Offline Mode switch
  # ---------------------------------------------------------------------------

  @unit @offline-library @story-4.3.4
  Scenario: First sync after sign-in
    Given I am signed in, online, and Offline Mode is on
    And there is no local library
    When the app starts
    Then my playlists, then the songs in them, then the rest of the catalogue, then favourites and recently viewed are stored
    And Preferences shows the last synced time, the number of songs and the storage used

  @unit @offline-library @story-4.3.4
  Scenario: Stale library is refreshed in the background
    Given the local library is older than 1 hour
    When the app starts or the device comes back online
    Then the library is refreshed in the background without blocking the page

  @unit @offline-library @story-4.3.4
  Scenario: Sync now
    Given my library was synced a few minutes ago
    When I press "Sync now" in Preferences
    Then the library is refreshed and the last synced time updates

  @unit @offline-library @story-4.3.4
  Scenario: Offline Mode is on by default and can be turned off
    Given I never changed the Offline Mode preference
    Then Offline Mode is on
    When I turn Offline Mode off
    Then the local library is wiped and no further sync runs

  @unit @offline-library @story-4.3.4
  Scenario Outline: The library is wiped on identity change
    Given the local library belongs to me
    When <event>
    Then the local library is wiped

    Examples:
      | event                                                 |
      | I sign out of the app                                 |
      | another user signs in on this device                  |
      | the app is online and the server says I am signed out |

  @unit @offline-library @story-4.3.4
  Scenario: A server that refuses the device does not cost the songs
    Given the local library belongs to me
    When my session ends while the server refuses this device
    Then the local library is kept

  @unit @offline-library @story-4.3.4
  Scenario: Guests get no local library
    Given I am not signed in
    Then no local library is created

  @unit @offline-library @story-4.3.4
  Scenario: Storage full keeps the playlist songs
    Given the browser refuses to store the whole catalogue
    Then the songs of my playlists are kept and Preferences says the library is partial

  # ---------------------------------------------------------------------------
  # Story 4.3.5 (#361) – Service worker and anonymous offline shell
  # ---------------------------------------------------------------------------

  @unit @offline-library @story-4.3.5
  Scenario: The shell is precached without user data
    When the service worker of a build installs
    Then it stores the offline shell page and the static chunks it needs in a cache named with the build id
    And it asked for the shell without the visitor's cookies

  @unit @offline-library @story-4.3.5
  Scenario Outline: Offline navigation gets the shell
    Given the shell is cached, my library is stored and the device is offline
    When I open the address "<path>"
    Then the service worker answers with the shell

    Examples:
      | path                    |
      | /                       |
      | /songs                  |
      | /songs/some-song        |
      | /library/playlists      |
      | /library/playlists/moon |

  @unit @offline-library @story-4.3.5
  Scenario Outline: The offline page stays the fallback
    Given <situation> and the device is offline
    When I open the address "/songs"
    Then I get the offline page as before

    Examples:
      | situation                |
      | the shell is not cached  |
      | no library is stored     |

  @unit @offline-library @story-4.3.5
  Scenario: Online requests keep going to the server
    Given the shell is cached, my library is stored and the device is online
    When a page loads assets or calls the API
    Then the service worker does not answer those requests
    When I navigate and the server answers within 5 seconds
    Then the service worker passes that answer through unchanged

  @unit @offline-library @story-4.3.5
  Scenario Outline: Online, but no usable answer from the server
    Given the shell is cached, my library is stored and the device is online
    When I navigate and <problem>
    Then the service worker answers with the shell
    And a banner says that there is no connection to the server and that I see my saved songs

    Examples:
      | problem                                     |
      | the server cannot be reached                |
      | the server refuses the page with 403        |
      | the server refuses the page with 429        |
      | the server refuses the page with 503        |
      | the server has not answered after 5 seconds |

  @unit @offline-library @story-4.3.5
  Scenario: Slow server without a stored library
    Given no library is stored and the device is online
    When I navigate and the server has not answered after 5 seconds
    Then the browser keeps waiting for the server, as before

  @unit @offline-library @story-4.3.5
  Scenario: Tapping a song inside the app, but no answer from the server
    Given the shell is cached, my library is stored and the device is online
    When I tap a link inside the app and the server has not answered after 5 seconds
    Then the app opens that address again and the service worker answers at once with the shell

  @unit @offline-library @story-4.3.5
  Scenario: A new deploy replaces the old caches
    Given the shell of an older build is cached
    When a new build installs and activates
    Then the older sfs-* caches are deleted and the shell of the new build is stored

  # ---------------------------------------------------------------------------
  # Story 4.3.6 (#362) – Offline views
  # ---------------------------------------------------------------------------

  @unit @offline-library @story-4.3.6
  Scenario: The song list offline
    Given my library is stored and the offline shell reads it
    When I open the song list "/songs" in the shell
    Then I see all stored songs with their author, key, categories and my favourites
    And search, songbook, language and sort give the same songs as online
    And no request goes to the server

  @unit @offline-library @story-4.3.6
  Scenario: A song offline
    Given my library is stored and the offline shell reads it
    When I open a stored song in the shell
    Then I have its lyrics and chords, can switch versions and transpose
    And the takes of the song stay empty without a request to the server

  @unit @offline-library @story-4.3.6
  Scenario: A song that is not in the library
    Given my library is stored and the offline shell reads it
    When I open a song that is not stored in the shell
    Then I see "This song is not saved on this device" with a link to the song list

  @unit @offline-library @story-4.3.6
  Scenario: Home and library offline
    Given my library is stored and the offline shell reads it
    When I open "/" or "/library/playlists" in the shell
    Then I see my favourites, drafts, recently viewed and playlists from the local copy

  # ---------------------------------------------------------------------------
  # Story 4.3.7 (#363) – Read-only mode, indicators, media notice
  # ---------------------------------------------------------------------------

  @unit @offline-library @story-4.3.7
  Scenario: Offline indicator
    Given I am offline
    Then a banner says "Offline · library saved <time>" and the header shows an offline badge
    When the device comes back online
    Then the banner disappears

  @unit @offline-library @story-4.3.7
  Scenario Outline: Save actions are disabled, not hidden
    Given I am offline
    Then <action> is shown greyed out with the hint "Not available offline" and does nothing

    Examples:
      | action                                                                |
      | create, edit, delete or publish a song                                |
      | link a song as a version of another song                              |
      | create, rename, delete or reorder a playlist, change its visibility   |
      | add or remove a song to a playlist                                    |
      | favourite (heart)                                                     |
      | record, upload, rename, share, publish, attribute or delete a take    |
      | change profile, password or e-mail notifications; sign out everywhere |
      | export a playlist as PDF                                              |

  @unit @offline-library @story-4.3.7
  Scenario: Settings that work offline stay usable
    Given I am offline
    Then theme, language, keep-awake and auto-hide navigation still work (they are stored on the device)

  @unit @offline-library @story-4.3.7
  Scenario: Signing out while offline asks first
    Given I am offline and my library is stored
    When I choose to sign out
    Then a warning says that my saved songs are removed from this device and that I can only sign in again with a connection
    When I cancel
    Then I stay signed in and my library is kept
    When I choose to sign out again and confirm
    Then I am signed out and the library is wiped at once

  @unit @offline-library @story-4.3.7
  Scenario: Media offline notice
    Given I am offline
    When a song has YouTube, Spotify or SoundCloud links or recordings
    Then each media block shows "Not available offline" instead of an embed or spinner

  @unit @offline-library @story-4.3.7
  Scenario: Background writes are skipped offline
    Given I am offline
    When I open a song
    Then no view is recorded and no "last seen" update is attempted

  # ---------------------------------------------------------------------------
  # Story 4.3.8 (#364) – End-to-end proof and preview build
  # ---------------------------------------------------------------------------

  @wip @planned-e2e @offline-library @story-4.3.8
  Scenario: Forest journey
    Given I signed in, the library synced, and the app is reloaded with the network off
    When I open "/library/playlists/<id>", then a song from it, then "/songs" and search
    Then everything renders from the local copy, media shows the offline notice and save actions are disabled

  @wip @planned-e2e @offline-library @story-4.3.8
  Scenario: No leak between accounts
    Given user A synced a library and signed out
    When user B signs in, syncs and goes offline
    Then B never sees A's private songs or playlists

  @wip @planned-e2e @offline-library @story-4.3.8
  Scenario: Signed out or Offline Mode off
    Given I signed out, or turned Offline Mode off
    When I go offline and navigate
    Then I get the offline page and no library

  @wip @planned-e2e @offline-library @story-4.3.8
  Scenario: Preview build
    When the integration branch is complete
    Then an image tagged offline-preview is built from feat/offline-library with the docker workflow
