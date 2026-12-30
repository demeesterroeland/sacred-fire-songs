// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// Rule: Authors may name several artists and are normalised for filtering
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { formatArtists, parseArtists, sortTagSuggestions } from '@/lib/songs/artistUtils';
import { aggregateArtists, type ArtistSummary } from '@/lib/songs/artistIndex';
import { songFilterConfig } from '@/lib/songs/filterConfig';
import { mapCompositionToSong } from '@/lib/songs/queries';
import type { SongBddWorld } from '../../support/world';

interface ArtistsWorld extends SongBddWorld {
  authorString?: string;
  parsedArtists?: string[];
  artistInput?: string[];
  storedAuthor?: string;
  suggestions?: { name: string; song_count: number }[];
  authorsOfSongs?: (string | null)[];
  artistList?: ArtistSummary[];
}

const rows = (authors: (string | null)[]) => authors.map((a, i) => ({ title: `Song ${i + 1}`, original_author: a }));

/** The song the song list would hold for an author text, through the app's own row mapping. */
const songBy = (author: string | null) =>
  mapCompositionToSong({
    id: 'song',
    title: 'Song',
    original_author: author,
    is_public: true,
    created_at: '2026-01-01T00:00:00Z',
    song_versions: [],
    song_category_map: [],
  });

const matchesArtist = (author: string | null, filter: string) => songFilterConfig.artist.match(songBy(author), filter);

Given('the author string {string}', function (this: ArtistsWorld, author: string) {
  this.authorString = author;
});

When('the artists are parsed', function (this: ArtistsWorld) {
  this.parsedArtists = parseArtists(this.authorString);
});

Then(/^the result is (\[.*\])$/, function (this: ArtistsWorld, json: string) {
  assert.deepEqual(this.parsedArtists, JSON.parse(json));
});

Given(/^the artists (\[.*\])$/, function (this: ArtistsWorld, json: string) {
  this.artistInput = JSON.parse(json);
});

When('they are formatted', function (this: ArtistsWorld) {
  this.storedAuthor = formatArtists(this.artistInput!);
});

Then('the stored author is {string}', function (this: ArtistsWorld, expected: string) {
  assert.equal(this.storedAuthor, expected);
});

Given(
  'artists Cari El \\({int} songs), Danit \\({int}), Herbert Quinteros \\({int}) and Ayla Nereo \\({int})',
  function (this: ArtistsWorld, cari: number, danit: number, herbert: number, ayla: number) {
    // Deliberately not in the expected order, also not for the two artists with the same count.
    this.suggestions = [
      { name: 'Ayla Nereo', song_count: ayla },
      { name: 'Herbert Quinteros', song_count: herbert },
      { name: 'Cari El', song_count: cari },
      { name: 'Danit', song_count: danit },
    ];
  }
);

When('the suggestions are sorted', function (this: ArtistsWorld) {
  this.suggestions = sortTagSuggestions(this.suggestions!);
});

Then('the order is Danit, Cari El, Herbert Quinteros, Ayla Nereo', function (this: ArtistsWorld) {
  assert.deepEqual(this.suggestions!.map((s) => s.name), ['Danit', 'Cari El', 'Herbert Quinteros', 'Ayla Nereo']);
});

Given(
  'songs by {string}, {string}, {string} and {string}',
  function (this: ArtistsWorld, a: string, b: string, c: string, d: string) {
    this.authorsOfSongs = [a, b, c, d];
  }
);

Given('songs by {string}, null, {string} and {string}', function (this: ArtistsWorld, a: string, c: string, d: string) {
  this.authorsOfSongs = [a, null, c, d];
});

When('the artist list is built', function (this: ArtistsWorld) {
  this.artistList = aggregateArtists(rows(this.authorsOfSongs!));
});

Then('there is one artist with {int} songs', function (this: ArtistsWorld, count: number) {
  assert.deepEqual(this.artistList!.map((a) => a.songCount), [count]);
});

Then('the canonical spelling is the one with more capital letters', function (this: ArtistsWorld) {
  assert.equal(this.artistList![0].name, 'FirstName SecondName');
  // Also when the spelling without capitals is seen first.
  const lowerFirst = [...this.authorsOfSongs!].sort((a) => (a === a?.toLowerCase() ? -1 : 1));
  assert.equal(lowerFirst[0], 'firstname secondname');
  assert.equal(aggregateArtists(rows(lowerFirst))[0].name, 'FirstName SecondName');
});

Then('the order is Danit, Traditional, No Artist', function (this: ArtistsWorld) {
  assert.deepEqual(this.artistList!.map((a) => a.name), ['Danit', 'Traditional', 'No Artist']);
});

Then('{string} has {int} songs', function (this: ArtistsWorld, name: string, count: number) {
  assert.equal(this.artistList!.find((a) => a.name === name)?.songCount, count);
});

Then(
  'the filter values {string} and {string} match songs with an empty or missing author',
  function (this: ArtistsWorld, first: string, second: string) {
    for (const filter of [first, second]) {
      assert.deepEqual(
        this.authorsOfSongs!.filter((author) => matchesArtist(author, filter)),
        [null, ''],
        `filter "${filter}"`
      );
    }
  }
);

Given('a song whose author is {string}', function (this: ArtistsWorld, author: string) {
  this.authorString = author;
});

Then('filtering by {string} and by {string} both match it', function (this: ArtistsWorld, a: string, b: string) {
  assert.equal(matchesArtist(this.authorString!, a), true, `"${a}"`);
  assert.equal(matchesArtist(this.authorString!, b), true, `"${b}"`);
  assert.equal(matchesArtist(this.authorString!, 'Another Singer'), false, 'the filter does narrow the list');
});
