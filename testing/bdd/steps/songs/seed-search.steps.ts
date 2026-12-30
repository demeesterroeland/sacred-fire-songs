// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// @seed: the titles and lyrics the search scenarios need.
import { Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { foldForSearch, songMatchesSearch } from '@/lib/songs/search';
import { anchorSong, hasLyricsIn, seededSongs } from '../../support/seededSongs';

const titles = async () => (await seededSongs()).map((s) => s.title);

Then('there are titles whose first words differ only by an accent \\({string} vs {string})', async function (first: string, second: string) {
  const songs = await seededSongs();
  const words = [first, second].map((title) => anchorSong(songs, title).title.split(' ')[0]);
  assert.notEqual(words[0], words[1], 'both words are spelled the same');
  assert.equal(foldForSearch(words[0]), foldForSearch(words[1]), `${words.join(' and ')} differ by more than an accent`);
  // So the song search finds both, with or without the accent.
  for (const query of words) {
    for (const title of [first, second]) {
      assert.ok(songMatchesSearch({ title, author: null }, query), `"${query}" does not find "${title}"`);
    }
  }
});

Then('a title longer than {int} characters containing an apostrophe and an emoji', async function (length: number) {
  const found = (await titles()).filter((t) => [...t].length > length && /['’]/.test(t) && /\p{Extended_Pictographic}/u.test(t));
  assert.ok(found.length > 0, `no seeded title over ${length} characters with an apostrophe and an emoji`);
});

Then('titles containing {string} both alone and inside longer titles', async function (word: string) {
  const all = await titles();
  assert.ok(all.includes(word), `no song titled just "${word}"`);
  assert.ok(all.some((t) => t !== word && t.includes(word)), `no longer title contains "${word}"`);
});

Then('content in Spanish, English, Portuguese, Italian, Nahuatl and Lakota', async function () {
  const songs = await seededSongs();
  for (const language of ['Spanish', 'English', 'Portuguese', 'Italian', 'Nahuatl', 'Lakota']) {
    assert.ok(songs.some((s) => hasLyricsIn(s, language)), `no seeded lyrics in ${language}`);
  }
});
