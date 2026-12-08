// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// @seed: the stored has_chords / has_melody flags, against the anchor of each shape and the app's own rule.
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { songFlags } from '@/lib/songs/versionFlags';
import { anchorSong, seededSongs, type SeededSong, type SeededVersion } from '../../support/seededSongs';
import type { SongBddWorld } from '../../support/world';

interface ShapeWorld extends SongBddWorld {
  songs?: SeededSong[];
  shapeSong?: SeededSong;
}

const inlineChords = (v: SeededVersion) => /\[[A-G][#b]?[^\]]*\]/.test(v.content_chordpro ?? '');
const lyricsOnly = (v: SeededVersion) => !!v.content_chordpro?.trim() && !v.content_chordpro.includes('[');
const links = (v: SeededVersion) => [v.youtube_url, v.spotify_url, v.soundcloud_url].filter(Boolean).length;
const noMedia = (v: SeededVersion) => links(v) === 0 && !v.melody_notation;
const onlyYouTube = (v: SeededVersion) => !!v.youtube_url && links(v) === 1 && !v.melody_notation;

/** The anchor of each shape, and what its first version must look like to be that shape. */
const SHAPES: Record<string, { anchor: string; is: (v: SeededVersion) => boolean }> = {
  'inline chords, no media': { anchor: 'Espíritu del agua', is: (v) => inlineChords(v) && noMedia(v) },
  'inline chords, YouTube link': { anchor: 'Pachamama', is: (v) => inlineChords(v) && onlyYouTube(v) },
  'lyrics only, no media': { anchor: 'Grandmother Earth', is: (v) => lyricsOnly(v) && noMedia(v) },
  'lyrics only, YouTube link': { anchor: 'Wakan Tanka', is: (v) => lyricsOnly(v) && onlyYouTube(v) },
  'inline chords, ABC melody notation, no links': {
    anchor: 'Canto Sem Fim',
    is: (v) => inlineChords(v) && links(v) === 0 && !!v.melody_notation?.startsWith('X:'),
  },
};

Given('a seeded song of shape {string}', async function (this: ShapeWorld, name: string) {
  const shape = SHAPES[name];
  assert.ok(shape, `unknown shape "${name}"`);
  this.songs = await seededSongs();
  this.shapeSong = anchorSong(this.songs, shape.anchor);
  assert.equal(this.shapeSong.versions.length, 1, `"${shape.anchor}" should have one version`);
  assert.ok(shape.is(this.shapeSong.versions[0]), `"${shape.anchor}" no longer has the shape "${name}"`);
});

Then(
  /^has_chords is (true|false) and has_melody is (true|false)$/,
  function (this: ShapeWorld, chords: string, melody: string) {
    const song = this.shapeSong!;
    assert.deepEqual(
      { has_chords: song.has_chords, has_melody: song.has_melody },
      { has_chords: chords === 'true', has_melody: melody === 'true' },
      `flags of "${song.title}"`
    );
    // Consistent for every seeded song: the stored flags are what the app derives from the versions.
    for (const s of this.songs!) {
      assert.deepEqual(
        { has_chords: s.has_chords, has_melody: s.has_melody },
        songFlags(s.versions),
        `flags of "${s.title}" do not match its versions`
      );
    }
  }
);
