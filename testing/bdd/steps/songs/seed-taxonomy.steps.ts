// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// @seed: artist categories and the tag distribution of the seeded songs. A "tag" is a sub-category that is not an artist.
import { Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { parseArtists, slugifyArtist } from '@/lib/songs/artistUtils';
import { seedDb } from '../../support/db';
import { assertAbout, generatedSongs, hasLyricsIn, seededSongs, type SeededSong } from '../../support/seededSongs';

const tagsOf = (song: SeededSong) => song.categories.filter((c) => c.parentSlug && c.parentSlug !== 'artists');

Then(
  'every distinct parsed artist has a subcategory under {string} with slug {string} and emoji {string}',
  async function (parent: string, slugPattern: string, emoji: string) {
    const artists = new Set((await seededSongs()).flatMap((s) => parseArtists(s.author)));
    assert.ok(artists.size > 0, 'no seeded song names an artist');

    const db = await seedDb();
    const { rows } = await db.query<{ slug: string; emoji: string | null }>(
      `SELECT k.slug, k.emoji FROM public.categories k
       JOIN public.categories par ON par.id = k.parent_id WHERE par.name = $1`,
      [parent]
    );
    const emojiBySlug = new Map(rows.map((r) => [r.slug, r.emoji]));
    for (const artist of artists) {
      const slug = slugPattern.replace('<slugified name>', slugifyArtist(artist));
      assert.ok(emojiBySlug.has(slug), `no subcategory "${slug}" under "${parent}" for "${artist}"`);
      assert.equal(emojiBySlug.get(slug), emoji, `emoji of "${slug}"`);
    }
  }
);

Then("the song is linked to each of its artists' subcategories", async function () {
  const songs = await seededSongs();
  assert.ok(songs.some((s) => parseArtists(s.author).length > 1), 'no seeded song with several artists');
  for (const song of songs) {
    const linked = song.categories.filter((c) => c.parentSlug === 'artists').map((c) => c.slug);
    const expected = new Set(parseArtists(song.author).map((artist) => `artist-${slugifyArtist(artist)}`));
    assert.deepEqual(linked.sort(), [...expected].sort(), `artists linked to "${song.title}"`);
  }
});

Then('every non-artist subcategory is used by at least one song', async function () {
  const db = await seedDb();
  const { rows } = await db.query<{ slug: string; songs: number }>(
    `SELECT k.slug, count(m.song_id)::int AS songs FROM public.categories k
     JOIN public.categories par ON par.id = k.parent_id
     LEFT JOIN public.song_category_map m ON m.category_id = k.id
     WHERE par.slug <> 'artists' GROUP BY k.slug`
  );
  assert.ok(rows.length > 0, 'no subcategories');
  assert.deepEqual(rows.filter((r) => r.songs === 0).map((r) => r.slug), [], 'subcategories without a song');
});

Then(
  'songs carry between {int} and {int} tags, normally distributed around {int}',
  async function (fewest: number, most: number, middle: number) {
    for (const song of await seededSongs()) {
      const n = tagsOf(song).length;
      assert.ok(n === 0 || (n >= fewest && n <= most), `"${song.title}" carries ${n} tags`);
    }

    const counts = (await generatedSongs()).map((s) => tagsOf(s).length).filter((n) => n > 0);
    assert.ok(counts.length > 0, 'no generated song has a tag');
    const songsWith = (n: number) => counts.filter((c) => c === n).length;
    const mean = counts.reduce((sum, n) => sum + n, 0) / counts.length;
    const nearMiddle = songsWith(middle - 1) + songsWith(middle) + songsWith(middle + 1);

    assert.ok(Math.abs(mean - middle) <= 0.5, `mean is ${mean.toFixed(2)} tags`);
    assert.ok(nearMiddle / counts.length >= 0.7, `only ${nearMiddle} of ${counts.length} songs are near ${middle} tags`);
    // A bell, not flat and not a single value: the middle beats both ends, and its neighbours exist.
    assert.ok(songsWith(middle) > songsWith(fewest) && songsWith(middle) > songsWith(most), `${middle} is not the peak`);
    assert.ok(songsWith(middle - 1) > 0 && songsWith(middle + 1) > 0, `no spread around ${middle}`);
    // Only a large sample can tell a real spread from nearly every song having the middle number.
    if (counts.length >= 500) {
      for (const n of [middle - 1, middle + 1]) {
        assert.ok(songsWith(n) / counts.length >= 0.1, `only ${songsWith(n)} of ${counts.length} songs carry ${n} tags`);
      }
    }
  }
);

// #878: the share within half a standard deviation of the middle, so it also notices a spread that is too narrow.
Then('about {int}% of the randomly generated songs with tags carry exactly {int}', async function (percent: number, tags: number) {
  const counts = (await generatedSongs()).map((s) => tagsOf(s).length).filter((n) => n > 0);
  assertAbout(counts.filter((n) => n === tags).length, counts.length, percent / 100, `songs with exactly ${tags} tags`);
});

Then('a few songs, at most about one in twenty, carry no tag at all', async function () {
  assert.ok((await seededSongs()).some((s) => tagsOf(s).length === 0), 'every seeded song has a tag');

  const generated = await generatedSongs();
  const bare = generated.filter((s) => tagsOf(s).length === 0).length;
  const most = 0.05 + 4 * Math.sqrt((0.05 * 0.95) / generated.length);
  assert.ok(bare / generated.length <= most, `${bare} of ${generated.length} generated songs carry no tag`);
  // The first generated songs each get a fixed tag (every subcategory is used), so a small seed may leave none bare.
  if (generated.length >= 170) assert.ok(bare > 0, 'no generated song is without tags');
});

Then('language tags include Spanish, English, Portuguese, Italian and Nahuatl content', async function () {
  const songs = await seededSongs();
  for (const language of ['Spanish', 'English', 'Portuguese', 'Italian', 'Nahuatl']) {
    const tagged = songs.filter((s) => s.categories.some((c) => c.parentSlug === 'languages' && c.name === language));
    assert.ok(tagged.some((s) => hasLyricsIn(s, language)), `no song tagged ${language} with ${language} lyrics`);
  }
});
