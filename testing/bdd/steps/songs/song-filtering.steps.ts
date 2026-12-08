// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// The filters of the song list: the declarative engine with `songFilterConfig`, as `useSongsFilter` runs it.
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { executeFilter } from '@/lib/declarative-filter/engine';
import { songFilterConfig, type SongFilterState } from '@/lib/songs/filterConfig';
import { mapCompositionToSong } from '@/lib/songs/queries';
import type { Song } from '@/lib/songUtils';
import type { SongBddWorld } from '../../support/world';

interface FilterWorld extends SongBddWorld {
  songs?: Song[];
  found?: Song[];
}

function song(title: string, author = '', key: string | null = null, isPublic = true): Song {
  return mapCompositionToSong({
    id: title,
    title,
    original_author: author,
    is_public: isPublic,
    created_at: '2026-01-01T00:00:00Z',
    song_versions: [{ key, content_chordpro: '', melody_notation: '' }],
    song_category_map: [],
  });
}

const filtered = (songs: Song[], state: Partial<SongFilterState>) =>
  executeFilter(songs, songFilterConfig, { status: 'all', ...state }).filteredItems;

const titles = (songs: Song[]) => songs.map((s) => s.title);

// --- Status ---

Given('songs that are public and songs that are private', function (this: FilterWorld) {
  this.songs = [
    song('Public One'),
    song('Private One', '', null, false),
    song('Public Two'),
    song('Private Two', '', null, false),
  ];
});

When('the status filter is {string}', function (this: FilterWorld, status: SongFilterState['status']) {
  this.found = filtered(this.songs!, { status });
});

Then('only songs with isPublic false are returned', function (this: FilterWorld) {
  assert.deepEqual(titles(this.found!), ['Private One', 'Private Two']);
});

Then('only public songs are returned', function (this: FilterWorld) {
  assert.deepEqual(titles(this.found!), ['Public One', 'Public Two']);
});

// --- Search text ---

Given(
  'the songs {string} \\(Traditional, Am), {string} \\(Danit, Em) and {string} \\(Medicine Family, G)',
  function (this: FilterWorld, a: string, b: string, c: string) {
    this.songs = [song(a, 'Traditional', 'Am'), song(b, 'Danit', 'Em'), song(c, 'Medicine Family', 'G')];
  }
);

Given('the song {string}', function (this: FilterWorld, title: string) {
  this.songs = [song(title)];
});

Given(
  'it is by {string}, with the lyric {string}, in the category {string} under {string}',
  function (this: FilterWorld, author: string, lyric: string, category: string, parent: string) {
    this.songs = [
      {
        ...this.songs![0],
        author,
        content: lyric,
        categories: [{ name: category, slug: 'healing', parent, parentSlug: 'tradition' }],
      },
    ];
  }
);

When('the search text is {string}', function (this: FilterWorld, search: string) {
  this.found = filtered(this.songs!, { search });
});

Then('{int} songs match', function (this: FilterWorld, count: number) {
  assert.equal(this.found!.length, count, `found: ${titles(this.found!).join(', ')}`);
});

Then('the song matches', function (this: FilterWorld) {
  assert.deepEqual(titles(this.found!), titles(this.songs!));
});

Then(
  'the searches {string}, {string}, {string} and {string} each find it',
  function (this: FilterWorld, a: string, b: string, c: string, d: string) {
    for (const search of [a, b, c, d]) {
      assert.deepEqual(titles(filtered(this.songs!, { search })), titles(this.songs!), `search "${search}"`);
    }
    assert.deepEqual(filtered(this.songs!, { search: 'fuego' }), [], 'a word the song does not have');
  }
);

// --- Category (one parent) and tags ---

/** A tag as the list query returns it: the sub-category with its parent. */
const tag = (slug: string, parent: string) => ({
  categories: { name: slug, slug, parent: { name: parent, slug: parent } },
});

Given('songs with various tags', function (this: FilterWorld) {
  const tagged = (title: string, ...tags: ReturnType<typeof tag>[]) =>
    mapCompositionToSong({
      id: title,
      title,
      original_author: '',
      is_public: true,
      created_at: '2026-01-01T00:00:00Z',
      song_versions: [],
      song_category_map: tags,
    });
  const water = tag('water', 'the-elements');
  const fire = tag('fire', 'the-elements');
  const plants = tag('plantas', 'nature');
  this.songs = [
    tagged('Water Song', water),
    tagged('Fire and Healing Song', fire, tag('healing', 'spiritual-concepts')),
    tagged('Plant Song', plants),
    tagged('Water and Plant Song', water, plants),
    tagged('Untagged Song'),
  ];
});

When('filtering by one parent category', function (this: FilterWorld) {
  this.found = filtered(this.songs!, { category: 'the-elements' });
});

Then('every song with at least one tag under that parent matches, and no other song', function (this: FilterWorld) {
  assert.deepEqual(titles(this.found!), ['Water Song', 'Fire and Healing Song', 'Water and Plant Song']);
});

When('filtering by two tag slugs', function (this: FilterWorld) {
  this.found = filtered(this.songs!, { tags: ['water', 'plantas'] });
});

Then('only songs carrying both tags match', function (this: FilterWorld) {
  assert.deepEqual(titles(this.found!), ['Water and Plant Song']);
});
