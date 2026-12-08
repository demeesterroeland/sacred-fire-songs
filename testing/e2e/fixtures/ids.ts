/**
 * Fixed fixture ids shared by specs and testing/e2e/global-teardown.ts, so desktop and
 * mobile projects upsert the same rows and the teardown can remove them.
 */
export const ADMIN_USERS_FIXTURE_IDS = {
  song: 'eeeeeeee-3610-4000-a000-000000000001',
  version: 'eeeeeeee-3610-4000-a000-000000000002',
  playlist: 'eeeeeeee-3610-4000-a000-000000000003',
} as const;

/**
 * Story 6.1.15 / G4.2 (#399): a song with one take owned by the gatekeeper and
 * shared with the member, plus one take owned by the member. Removed by
 * testing/e2e/global-teardown.ts.
 */
export const SHARED_TAKES_FIXTURE_IDS = {
  song: 'eeeeeeee-3615-4000-a000-000000000001',
  version: 'eeeeeeee-3615-4000-a000-000000000002',
  sharedTake: 'eeeeeeee-3615-4000-a000-000000000003',
  ownTake: 'eeeeeeee-3615-4000-a000-000000000004',
} as const;

/**
 * Story 6.1.16 / G4.3 (#400): a song with one public take of the member, shared with
 * two people and attributed to a singer without an account. Removed by
 * testing/e2e/global-teardown.ts.
 */
export const TAKE_STATUS_FIXTURE_IDS = {
  song: 'eeeeeeee-3616-4000-a000-000000000001',
  version: 'eeeeeeee-3616-4000-a000-000000000002',
  take: 'eeeeeeee-3616-4000-a000-000000000003',
} as const;

/**
 * Story 6.1.17 / G4.4 (#401): a song with one private take of the member, for the
 * take action sheet. Removed by testing/e2e/global-teardown.ts.
 */
export const TAKE_ACTIONS_FIXTURE_IDS = {
  song: 'eeeeeeee-3617-4000-a000-000000000001',
  version: 'eeeeeeee-3617-4000-a000-000000000002',
  take: 'eeeeeeee-3617-4000-a000-000000000003',
} as const;

/**
 * UX v2 validation 1 (fix 7): a public song whose Original has chords and whose Simplified is lyrics only,
 * flagged has_chords = true at song level. Removed by testing/e2e/global-teardown.ts.
 */
export const VALIDATION_1_FIXTURE_IDS = {
  song: 'eeeeeeee-3619-4000-a000-000000000001',
  original: 'eeeeeeee-3619-4000-a000-000000000002',
  simplified: 'eeeeeeee-3619-4000-a000-000000000003',
} as const;

/**
 * Story 6.1.18 / G4.5 (#402): a private song owned by the member with one take of the member.
 * The spec makes the song public while it runs and resets it first. Removed by
 * testing/e2e/global-teardown.ts.
 */
export const SHARE_EXPLAIN_FIXTURE_IDS = {
  song: 'eeeeeeee-3618-4000-a000-000000000001',
  version: 'eeeeeeee-3618-4000-a000-000000000002',
  take: 'eeeeeeee-3618-4000-a000-000000000003',
} as const;

/**
 * Story 6.1.19 / G4.6 (#403): a song with one take owned by the gatekeeper and shared with
 * the member, for the "Shared with me" journey. Removed by testing/e2e/global-teardown.ts.
 */
export const SHARED_WITH_ME_FIXTURE_IDS = {
  song: 'eeeeeeee-3619-4000-a000-000000000001',
  version: 'eeeeeeee-3619-4000-a000-000000000002',
  take: 'eeeeeeee-3619-4000-a000-000000000003',
} as const;

/**
 * Story 6.1.11 / G2.6 (#395): a public song with two versions (Original, Simplified) and a public
 * song with a single version, for the version switch under the title. Removed by
 * testing/e2e/global-teardown.ts.
 */
export const VARIANT_SLOT_FIXTURE_IDS = {
  song: 'eeeeeeee-3611-4000-a000-000000000001',
  original: 'eeeeeeee-3611-4000-a000-000000000002',
  simplified: 'eeeeeeee-3611-4000-a000-000000000003',
  singleSong: 'eeeeeeee-3611-4000-a000-000000000004',
  singleVersion: 'eeeeeeee-3611-4000-a000-000000000005',
  // Edit round trip: "Original" has chords, "Simplified" is lyrics only.
  flagsSong: 'eeeeeeee-3611-4000-a000-000000000006',
  flagsOriginal: 'eeeeeeee-3611-4000-a000-000000000007',
  flagsSimplified: 'eeeeeeee-3611-4000-a000-000000000008',
} as const;

/**
 * Story 6.1.21 / G4.8 (#405): songs and takes of the member for the "Make public" consent dialog
 * and for guests hearing public takes. The specs reset the takes first. Removed by
 * testing/e2e/global-teardown.ts.
 * - song/version/take: public song, private take.
 * - longTake: a take with a very long unbroken name on the same public song.
 * - privateSong/privateVersion/privateTake: a private song with a private take.
 * - guestSong/guestVersion/guestTake: public song, public take with the singer consent (audio
 *   uploaded by the spec under the member's own storage folder).
 * - emptySong/emptyVersion: public song without takes.
 */
export const PUBLISH_CONSENT_FIXTURE_IDS = {
  song: 'eeeeeeee-3621-4000-a000-000000000001',
  version: 'eeeeeeee-3621-4000-a000-000000000002',
  take: 'eeeeeeee-3621-4000-a000-000000000003',
  longTake: 'eeeeeeee-3621-4000-a000-000000000004',
  privateSong: 'eeeeeeee-3621-4000-a000-000000000005',
  privateVersion: 'eeeeeeee-3621-4000-a000-000000000006',
  privateTake: 'eeeeeeee-3621-4000-a000-000000000007',
  guestSong: 'eeeeeeee-3621-4000-a000-000000000008',
  guestVersion: 'eeeeeeee-3621-4000-a000-000000000009',
  guestTake: 'eeeeeeee-3621-4000-a000-00000000000a',
  emptySong: 'eeeeeeee-3621-4000-a000-00000000000b',
  emptyVersion: 'eeeeeeee-3621-4000-a000-00000000000c',
} as const;

/**
 * Story 6.1.34 / G9.2 (#418): a public song of the member with one private take and one public
 * take (with the singer consent), for the accessibility audit of the song page, the Practice
 * panel and its sheets. Removed by testing/e2e/global-teardown.ts.
 */
export const A11Y_AUDIT_FIXTURE_IDS = {
  song: 'eeeeeeee-3634-4000-a000-000000000001',
  version: 'eeeeeeee-3634-4000-a000-000000000002',
  privateTake: 'eeeeeeee-3634-4000-a000-000000000003',
  publicTake: 'eeeeeeee-3634-4000-a000-000000000004',
  /** A second song with a reference video, so the Listen tab shows the embedded player. */
  playerSong: 'eeeeeeee-3634-4000-a000-000000000005',
  playerVersion: 'eeeeeeee-3634-4000-a000-000000000006',
} as const;

/**
 * UX v2 validation round 1, review round (testing/e2e/tests/search/suggestion-interactions.spec.ts): a public song with
 * a chord Original of eight lines and a lyrics-only "Labels" version whose only brackets are section labels
 * ("[Chorus]"). Removed by testing/e2e/global-teardown.ts.
 */
export const VALIDATION_1_REVIEW_FIXTURE_IDS = {
  song: 'eeeeeeee-3700-4000-a000-000000000001',
  original: 'eeeeeeee-3700-4000-a000-000000000002',
  labels: 'eeeeeeee-3700-4000-a000-000000000003',
} as const;

/**
 * UX v2 validation round 2: a public song with a very long title, an Original with chords and a lyrics-only
 * Simplified that has section labels ([Chorus], [Bridge], [Coda]). Removed by testing/e2e/global-teardown.ts.
 */
export const VALIDATION_2_FIXTURE_IDS = {
  song: 'eeeeeeee-3620-4000-a000-000000000001',
  original: 'eeeeeeee-3620-4000-a000-000000000002',
  simplified: 'eeeeeeee-3620-4000-a000-000000000003',
  /** A recording of the member on the Original (review round: a recording link follows its version). */
  recording: 'eeeeeeee-3620-4000-a000-000000000004',
  /** A public recording of the member, so the "Your recordings" card has both a public and a private count (#838). */
  publicRecording: 'eeeeeeee-3620-4000-a000-000000000005',
} as const;

/**
 * #490: a public song with two takes of the member, both attributed to the musician, each with a
 * real MP3 in storage, so the musician's profile can play them. Removed by testing/e2e/global-teardown.ts.
 */
export const PROFILE_PLAYBACK_FIXTURE_IDS = {
  song: 'eeeeeeee-3490-4000-a000-000000000001',
  version: 'eeeeeeee-3490-4000-a000-000000000002',
  first: 'eeeeeeee-3490-4000-a000-000000000003',
  second: 'eeeeeeee-3490-4000-a000-000000000004',
} as const;

/**
 * Story 6.2.6 (#509): a catalog-like song with an original, two songbook variants and a translation
 * (labels and the 375 px switch). Removed by testing/e2e/global-teardown.ts.
 */
export const VERSION_LABELS_FIXTURE_IDS = {
  song: 'eeeeeeee-5090-4000-a000-000000000001',
  original: 'eeeeeeee-5090-4000-a000-000000000002',
  variantB: 'eeeeeeee-5090-4000-a000-000000000003',
  variantC: 'eeeeeeee-5090-4000-a000-000000000004',
  translation: 'eeeeeeee-5090-4000-a000-000000000005',
  bookA: 'e2e-509-songbook-a',
  bookB: 'e2e-509-songbook-b',
  bookC: 'e2e-509-songbook-c',
} as const;

/**
 * #565: a public song of the member without an author, for "No artist" on the song row, the song page
 * and the admin member page. Removed by testing/e2e/global-teardown.ts.
 */
export const NO_ARTIST_FIXTURE_IDS = {
  song: 'eeeeeeee-3565-4000-a000-000000000001',
  version: 'eeeeeeee-3565-4000-a000-000000000002',
} as const;

/**
 * Story 6.2.26 / G1.5 (#598): two public songs owned by the admin for the "suggest a version link" journey: the member
 * suggests the source as a version of the target, an admin links them (the source song is deleted). The spec resets
 * the rows first; removed by testing/e2e/global-teardown.ts.
 */
export const SUGGEST_LINK_FIXTURE_IDS = {
  source: 'eeeeeeee-3626-4000-a000-000000000001',
  sourceVersion: 'eeeeeeee-3626-4000-a000-000000000002',
  target: 'eeeeeeee-3626-4000-a000-000000000003',
  targetVersion: 'eeeeeeee-3626-4000-a000-000000000004',
} as const;
export const SUGGEST_LINK_TITLES = { source: 'E2E Suggest Source', target: 'E2E Suggest Target' } as const;

/**
 * Story 6.2.26 / G1.5 (#598): a hub song and three songs suggested as versions of it (three open suggestions of the
 * member), for the review badge. Removed by testing/e2e/global-teardown.ts.
 */
export const SUGGEST_BADGE_FIXTURE_IDS = {
  hub: 'eeeeeeee-3626-4000-a000-000000000010',
  sources: [
    'eeeeeeee-3626-4000-a000-000000000011',
    'eeeeeeee-3626-4000-a000-000000000012',
    'eeeeeeee-3626-4000-a000-000000000013',
  ],
} as const;
export const SUGGEST_BADGE_TITLES = { hub: 'E2E Badge Hub', source: (i: number) => `E2E Badge Source ${i + 1}` } as const;

/**
 * Story 6.1.9 / G2.4 (#393, #838): a public song of the member, long enough that auto-scroll is offered, for the
 * ⋮ menu of a song's owner. Removed by testing/e2e/global-teardown.ts.
 */
export const ACTION_BAR_FIXTURE_IDS = {
  song: 'eeeeeeee-3393-4000-a000-000000000001',
  version: 'eeeeeeee-3393-4000-a000-000000000002',
} as const;

/**
 * #838: a song of the member for the recording scenarios, without media or takes; the member uploads takes to it.
 * Private, so that no list of public songs changes. Removed by testing/e2e/global-teardown.ts.
 */
export const RECORDING_FIXTURE_IDS = {
  song: 'eeeeeeee-3838-4000-a000-000000000001',
  version: 'eeeeeeee-3838-4000-a000-000000000002',
} as const;

/** #838: the private song of testing/e2e/fixtures/parkedTakes.ts. */
export const PARKED_TAKES_SONG_ID = 'eeeeeeee-3838-4000-a000-000000000003';

/**
 * #838: a private song of the gatekeeper that sorts first, with an author no other song has, for "search by the
 * author on the first card". The spec removes it itself; testing/e2e/global-teardown.ts removes a leftover.
 */
export const FIRST_CARD_FIXTURE_IDS = {
  song: 'eeeeeeee-3839-4000-a000-000000000001',
  version: 'eeeeeeee-3839-4000-a000-000000000002',
} as const;

/**
 * #838: a private song of the member with key G, capo 0, a YouTube and a Spotify link and no SoundCloud link, for the
 * slow profile lookup. Private, so that no list of public songs changes. Removed by testing/e2e/global-teardown.ts.
 */
export const SLOW_PROFILE_FIXTURE_IDS = {
  song: 'eeeeeeee-3840-4000-a000-000000000001',
  version: 'eeeeeeee-3840-4000-a000-000000000002',
} as const;
