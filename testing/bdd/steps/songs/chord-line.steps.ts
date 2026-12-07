// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// Which lines count as chords written above the lyrics.
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { convertChordsOverLyricsToChordPro, hasChords } from '@/lib/chordProParsing';
import type { SongBddWorld } from '../../support/world';

interface ChordLineWorld extends SongBddWorld {
  chords?: string[];
  chordLine?: string;
}

const LYRIC = 'Down by the river where the water sings';

Given(
  'a line whose tokens match the pattern letter A-G, optional # or b, optional m\\/min\\/maj\\/dim\\/aug\\/sus\\/add, optional number and optional slash bass',
  function (this: ChordLineWorld) {
    this.chords = ['C#m7', 'Bbsus4/F'];
  }
);

Given('tokens in parentheses and the {string} character are ignored', function (this: ChordLineWorld, bar: string) {
  // Two chords and one word. Counted as words, the three words in parentheses or the three bars would outnumber them.
  this.chordLine = `${bar} ${this.chords![0]} (play very softly) ${bar} ${this.chords![1]} ${bar} slowly`;
});

When('more than half of the tokens are chords', function (this: ChordLineWorld) {
  this.convertedContent = convertChordsOverLyricsToChordPro(`${this.chordLine}\n${LYRIC}`);
});

Then('the line is merged as chords into the lyric line below it', function (this: ChordLineWorld) {
  const lines = this.convertedContent.split('\n');
  assert.equal(lines.length, 1, this.convertedContent);
  for (const chord of this.chords!) assert.ok(lines[0].includes(`[${chord}]`), lines[0]);
  assert.ok(lines[0].replace(/\[[^\]]*\]/g, '').includes(LYRIC), lines[0]);
});

Then(
  'a line with only {string}, with one word between bars or with only half its tokens chords stays text',
  function (bar: string) {
    for (const line of [bar, `${bar} some ${bar}`, `${bar} C ${bar} soft ${bar}`]) {
      const song = `${line}\n${LYRIC}`;
      assert.equal(convertChordsOverLyricsToChordPro(song), song, line);
      assert.equal(hasChords(song), false, line);
    }
  }
);
