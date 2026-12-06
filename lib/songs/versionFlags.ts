/**
 * Song-level capability flags across ALL versions (Epic 6.1, Story 6.1.11 / G2.6, #395, UXA-048).
 *
 * `compositions.has_chords` / `has_melody` drive the filters, the cards, transpose and the reader for the
 * whole song. Since a song can have several versions (`?version=` makes editing one the normal case), a
 * flag is true when ANY version has it: saving a lyrics-only "Simplified" must not clear the chords of
 * "Original".
 *
 * The stored flags are derived by the database (Story 7.1.1 / D1.1, #551): trigger trg_sync_song_flags runs
 * public.fn_has_chords / fn_version_has_melody after every version write, so no client writes them. This module
 * is the TypeScript mirror of that rule, for what the UI shows before a save (the reader follows the version
 * being shown with versionHasChords); testing/unit/tests/lib/songs/songFlagsParity.test.ts keeps both in step.
 */
import { hasChords } from '@/lib/chordProParsing';

export interface VersionFlagSource {
  content_chordpro?: string | null;
  youtube_url?: string | null;
  spotify_url?: string | null;
  soundcloud_url?: string | null;
  melody_notation?: string | null;
}

export interface SongFlags {
  has_chords: boolean;
  has_melody: boolean;
}

export function versionHasMelody(v: VersionFlagSource): boolean {
  return !!(v.youtube_url || v.spotify_url || v.soundcloud_url || v.melody_notation);
}

/** Does this one version carry chords? The reader (Chords switch, transpose) follows the version being shown. */
export function versionHasChords(v: Pick<VersionFlagSource, 'content_chordpro'> | null | undefined): boolean {
  return hasChords(v?.content_chordpro ?? '');
}

export function songFlags(versions: ReadonlyArray<VersionFlagSource>): SongFlags {
  return {
    has_chords: versions.some((v) => hasChords(v.content_chordpro ?? '')),
    has_melody: versions.some(versionHasMelody),
  };
}
