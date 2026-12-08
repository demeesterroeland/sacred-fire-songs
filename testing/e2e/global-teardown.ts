import { assertLocalDatabase, localClient } from '../../scripts/db/lib/localDatabase.mjs';
import { ACTION_BAR_FIXTURE_IDS, A11Y_AUDIT_FIXTURE_IDS, NO_ARTIST_FIXTURE_IDS, PROFILE_PLAYBACK_FIXTURE_IDS, ADMIN_USERS_FIXTURE_IDS, PUBLISH_CONSENT_FIXTURE_IDS, SHARED_TAKES_FIXTURE_IDS, SHARED_WITH_ME_FIXTURE_IDS, SHARE_EXPLAIN_FIXTURE_IDS, TAKE_ACTIONS_FIXTURE_IDS, TAKE_STATUS_FIXTURE_IDS, VALIDATION_1_FIXTURE_IDS, VALIDATION_1_REVIEW_FIXTURE_IDS, VALIDATION_2_FIXTURE_IDS, VARIANT_SLOT_FIXTURE_IDS, VERSION_LABELS_FIXTURE_IDS, SUGGEST_LINK_FIXTURE_IDS, SUGGEST_LINK_TITLES, SUGGEST_BADGE_FIXTURE_IDS, SUGGEST_BADGE_TITLES, RECORDING_FIXTURE_IDS, FIRST_CARD_FIXTURE_IDS, SLOW_PROFILE_FIXTURE_IDS } from './fixtures/ids';
import { restoreLeftoverTakes } from './fixtures/parkedTakes';

/**
 * Story 6.1.33 / G9.1 (#417): leave no test fixtures behind in the shared
 * database, so demos and screenshots show real-looking data.
 *
 * Runs once after all projects (desktop + mobile share the same fixed ids, so
 * a per-spec afterAll would delete rows the other project still uses).
 * Removes the admin-users fixtures by id, plus timestamped smoke playlists and
 * E2E practice takes older than ten minutes (a concurrent run against the same
 * database keeps its in-flight rows). Clean-up never fails the test run.
 * It only touches a database on this machine (#907): with E2E_REUSE_DB=1 no setup checked the address before.
 */
const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

const STALE = "created_at < now() - interval '10 minutes'";

export default async function globalTeardown(): Promise<void> {
  try {
    assertLocalDatabase(DATABASE_URL, 'delete test rows');
  } catch (err) {
    // The message only: it names the host, never the password or the address.
    console.warn(`[e2e globalTeardown] skipping clean-up: ${(err as Error).message}`);
    return;
  }
  const client = localClient({ connectionString: DATABASE_URL });
  try {
    await client.connect();
  } catch (err) {
    console.warn('[e2e globalTeardown] database unreachable, skipping clean-up:', err);
    return;
  }
  try {
    const ids = ADMIN_USERS_FIXTURE_IDS;
    const shared = SHARED_TAKES_FIXTURE_IDS;
    // #838: seeded takes that a killed worker left parked go back to their own song.
    await restoreLeftoverTakes().catch((err) => console.warn('[e2e globalTeardown] parked takes not restored:', err));
    await client.query('BEGIN');
    // #490 profile playback takes (the MP3s stay at fixed paths and are overwritten on the next run).
    const noArtist = NO_ARTIST_FIXTURE_IDS;
    await client.query('DELETE FROM public.song_versions WHERE id = $1', [noArtist.version]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [noArtist.song]);
    const playback = PROFILE_PLAYBACK_FIXTURE_IDS;
    await client.query('DELETE FROM public.user_recordings WHERE id = ANY($1)', [[playback.first, playback.second]]);
    await client.query('DELETE FROM public.song_versions WHERE id = $1', [playback.version]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [playback.song]);
    // Takes first (their shares and notifications cascade), then version and song.
    await client.query('DELETE FROM public.user_recordings WHERE id = ANY($1)', [[shared.sharedTake, shared.ownTake]]);
    await client.query('DELETE FROM public.song_versions WHERE id = $1', [shared.version]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [shared.song]);
    const status = TAKE_STATUS_FIXTURE_IDS;
    await client.query('DELETE FROM public.user_recordings WHERE id = $1', [status.take]);
    await client.query("DELETE FROM public.singer_invitations WHERE email_norm = 'e2e-status-ana@sfs.example'");
    await client.query('DELETE FROM public.song_versions WHERE id = $1', [status.version]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [status.song]);
    const actions = TAKE_ACTIONS_FIXTURE_IDS;
    await client.query('DELETE FROM public.user_recordings WHERE id = $1', [actions.take]);
    await client.query('DELETE FROM public.song_versions WHERE id = $1', [actions.version]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [actions.song]);
    const consent = PUBLISH_CONSENT_FIXTURE_IDS;
    await client.query('DELETE FROM public.user_recordings WHERE id = ANY($1)', [[consent.take, consent.longTake, consent.privateTake, consent.guestTake]]);
    await client.query('DELETE FROM public.song_versions WHERE id = ANY($1)', [[consent.version, consent.privateVersion, consent.guestVersion, consent.emptyVersion]]);
    await client.query('DELETE FROM public.compositions WHERE id = ANY($1)', [[consent.song, consent.privateSong, consent.guestSong, consent.emptySong]]);
    const audit = A11Y_AUDIT_FIXTURE_IDS;
    await client.query('DELETE FROM public.user_recordings WHERE id = ANY($1)', [[audit.privateTake, audit.publicTake]]);
    await client.query('DELETE FROM public.song_versions WHERE id = ANY($1)', [[audit.version, audit.playerVersion]]);
    await client.query('DELETE FROM public.compositions WHERE id = ANY($1)', [[audit.song, audit.playerSong]]);
    const explain = SHARE_EXPLAIN_FIXTURE_IDS;
    await client.query('DELETE FROM public.user_recordings WHERE id = $1', [explain.take]);
    await client.query('DELETE FROM public.song_versions WHERE id = $1', [explain.version]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [explain.song]);
    const inbox = SHARED_WITH_ME_FIXTURE_IDS;
    await client.query('DELETE FROM public.user_recordings WHERE id = $1', [inbox.take]);
    await client.query('DELETE FROM public.song_versions WHERE id = $1', [inbox.version]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [inbox.song]);
    const v1 = VALIDATION_1_FIXTURE_IDS;
    await client.query('DELETE FROM public.song_versions WHERE id = ANY($1)', [[v1.original, v1.simplified]]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [v1.song]);
    const v1r = VALIDATION_1_REVIEW_FIXTURE_IDS;
    await client.query('DELETE FROM public.song_versions WHERE id = ANY($1)', [[v1r.original, v1r.labels]]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [v1r.song]);
    await client.query('DELETE FROM public.song_versions WHERE id = $1', [ACTION_BAR_FIXTURE_IDS.version]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [ACTION_BAR_FIXTURE_IDS.song]);
    const v2 = VALIDATION_2_FIXTURE_IDS;
    await client.query('DELETE FROM public.user_recordings WHERE id = ANY($1)', [[v2.recording, v2.publicRecording]]);
    await client.query('DELETE FROM public.song_versions WHERE id = ANY($1)', [[v2.original, v2.simplified]]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [v2.song]);
    // #598 link suggestions: the suggestion rows and notifications first, then the audit rows, versions and songs
    // (the source song is gone after the link; the redirect cascades with the target).
    const suggest = SUGGEST_LINK_FIXTURE_IDS;
    const suggestTitles = [SUGGEST_LINK_TITLES.source, SUGGEST_LINK_TITLES.target];
    await client.query('DELETE FROM public.notifications WHERE type LIKE $1 AND (metadata->>$2 = ANY($3) OR metadata->>$4 = ANY($3))', ['link_suggestion_%', 'source_title', suggestTitles, 'target_title']);
    await client.query('DELETE FROM public.song_link_suggestions WHERE source_title = ANY($1) OR target_title = ANY($1)', [suggestTitles]);
    await client.query('DELETE FROM public.song_link_audit WHERE source_title = ANY($1) OR target_title = ANY($1)', [suggestTitles]);
    await client.query('DELETE FROM public.composition_redirects WHERE old_id = ANY($1)', [[suggest.source, suggest.target]]);
    await client.query('DELETE FROM public.song_versions WHERE id = ANY($1)', [[suggest.sourceVersion, suggest.targetVersion]]);
    await client.query('DELETE FROM public.compositions WHERE id = ANY($1)', [[suggest.source, suggest.target]]);
    const badge = SUGGEST_BADGE_FIXTURE_IDS;
    const badgeTitles = [SUGGEST_BADGE_TITLES.hub, ...badge.sources.map((_, i) => SUGGEST_BADGE_TITLES.source(i))];
    await client.query('DELETE FROM public.song_link_suggestions WHERE source_title = ANY($1) OR target_title = ANY($1)', [badgeTitles]);
    await client.query('DELETE FROM public.compositions WHERE id = ANY($1)', [[badge.hub, ...badge.sources]]);
    const variants = VARIANT_SLOT_FIXTURE_IDS;
    await client.query('DELETE FROM public.song_versions WHERE id = ANY($1)', [[variants.original, variants.simplified, variants.singleVersion, variants.flagsOriginal, variants.flagsSimplified]]);
    await client.query('DELETE FROM public.compositions WHERE id = ANY($1)', [[variants.song, variants.singleSong, variants.flagsSong]]);
    // #509 version labels: versions first (their sources cascade), then the songbooks they cited.
    const labels = VERSION_LABELS_FIXTURE_IDS;
    await client.query('DELETE FROM public.song_versions WHERE id = ANY($1)', [[labels.original, labels.variantB, labels.variantC, labels.translation]]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [labels.song]);
    await client.query('DELETE FROM public.songbooks WHERE id = ANY($1)', [[labels.bookA, labels.bookB, labels.bookC]]);
    await client.query('DELETE FROM public.song_versions WHERE id = $1', [FIRST_CARD_FIXTURE_IDS.version]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [FIRST_CARD_FIXTURE_IDS.song]);
    await client.query('DELETE FROM public.song_versions WHERE id = $1', [SLOW_PROFILE_FIXTURE_IDS.version]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [SLOW_PROFILE_FIXTURE_IDS.song]);
    // #838 recording scenarios: takes left on the upload fixture first.
    const recording = RECORDING_FIXTURE_IDS;
    await client.query('DELETE FROM public.user_recordings WHERE song_version_id = $1', [recording.version]);
    await client.query('DELETE FROM public.song_versions WHERE id = $1', [recording.version]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [recording.song]);
    await client.query('DELETE FROM public.playlists WHERE id = $1', [ids.playlist]);
    await client.query('DELETE FROM public.song_versions WHERE id = $1', [ids.version]);
    await client.query('DELETE FROM public.compositions WHERE id = $1', [ids.song]);
    const playlists = await client.query(
      `DELETE FROM public.playlists WHERE title ~ '^Smoke Test Playlist [0-9]+$' AND ${STALE}`
    );
    const takes = await client.query(
      `DELETE FROM public.user_recordings
        WHERE recording_name ~ '^E2E (Practice|Uploaded File|Continuity Test) - [0-9]+$' AND ${STALE}`
    );
    await client.query('COMMIT');
    console.log(
      `[e2e globalTeardown] removed test fixtures (${playlists.rowCount ?? 0} smoke playlists, ${takes.rowCount ?? 0} E2E takes).`
    );
  } catch (err) {
    await client.query('ROLLBACK').catch(() => undefined);
    console.warn('[e2e globalTeardown] clean-up failed, fixtures left in place:', err);
  } finally {
    await client.end();
  }
}
