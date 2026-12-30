// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// The composition → song mapping that the server and the browser fetchers share.
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { mapCompositionToSong, type CompositionRow } from '@/lib/songs/queries';
import type { Song } from '@/lib/songUtils';
import type { SongBddWorld } from '../../support/world';

interface MappingWorld extends SongBddWorld {
  composition?: CompositionRow;
  mappedSong?: Song;
}

function composition(overrides: Partial<CompositionRow> = {}): CompositionRow {
  return {
    id: 'composition-1',
    title: 'Test Song',
    original_author: 'Test Author',
    is_public: true,
    has_chords: false,
    has_melody: false,
    created_at: '2026-01-01T00:00:00Z',
    song_versions: [],
    song_category_map: [],
    ...overrides,
  };
}

Given(
  'a composition {string} by {string} that is public with has_chords true and has_melody false',
  function (this: MappingWorld, title: string, author: string) {
    this.composition = composition({ title, original_author: author, is_public: true, has_chords: true, has_melody: false });
  }
);

Given('its first version has content {string} and key {string}', function (this: MappingWorld, content: string, key: string) {
  this.composition!.song_versions = [
    // A younger version first in the row list: "first" is the oldest, not the first to arrive.
    { id: 'v2', created_at: '2026-02-01T00:00:00Z', key: 'G', content_chordpro: '[G]Later', melody_notation: null },
    { id: 'v1', created_at: '2026-01-01T00:00:00Z', key, content_chordpro: content, melody_notation: null },
  ];
});

Given('a composition that has no versions', function (this: MappingWorld) {
  this.composition = composition({ song_versions: [] });
});

Given('a composition whose is_public, has_chords and has_melody are null', function (this: MappingWorld) {
  this.composition = composition({ is_public: null as unknown as boolean, has_chords: null, has_melody: null });
});

Given(
  'a song mapped to the category {string} \\(slug {string}) under parent {string}',
  function (this: MappingWorld, name: string, slug: string, parent: string) {
    this.composition = composition({
      song_category_map: [{ categories: { name, slug, parent: { name: parent, slug: parent.toLowerCase() } } }],
    });
  }
);

When('the composition is mapped to a song', function (this: MappingWorld) {
  this.mappedSong = mapCompositionToSong(this.composition!);
});

Then(
  'the song has key {string}, content {string}, isPublic true, hasChords true and hasMelody false',
  function (this: MappingWorld, key: string, content: string) {
    const song = this.mappedSong!;
    assert.deepEqual(
      [song.songKey, song.content, song.isPublic, song.hasChords, song.hasMelody],
      [key, content, true, true, false]
    );
  }
);

Then('the song key is null and the content is an empty string', function (this: MappingWorld) {
  assert.equal(this.mappedSong!.songKey, null);
  assert.equal(this.mappedSong!.content, '');
});

Then('isPublic is true, hasChords is false and hasMelody is false', function (this: MappingWorld) {
  const song = this.mappedSong!;
  assert.deepEqual([song.isPublic, song.hasChords, song.hasMelody], [true, false, false]);
});

Then("the song's first category has parent {string}", function (this: MappingWorld, parent: string) {
  assert.equal(this.mappedSong!.categories[0]?.parent, parent);
});

Then('a song without mappings has an empty category list', function () {
  assert.deepEqual(mapCompositionToSong(composition({ song_category_map: null })).categories, []);
});
