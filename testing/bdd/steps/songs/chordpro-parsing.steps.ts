// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// Rule: ChordPro content is parsed into title, author, key, capo and chord/lyric lines
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { convertChordsOverLyricsToChordPro, hasChords, isBareChordLine, parseChordPro } from '@/lib/chordProParsing';
import type { SongBddWorld } from '../../support/world';

const fixtures = path.resolve(__dirname, '../../../fixtures/text');
const readFixture = (name: string) => fs.readFileSync(path.join(fixtures, name), 'utf-8');

const linesOf = (text: string) => text.split('\n');

/** The chord names written on the chord lines of the source text. */
const chordLineTokens = (text: string) =>
  new Set(linesOf(text).filter(isBareChordLine).flatMap((line) => line.trim().split(/\s+/)));

const lyricLines = (text: string) => linesOf(text).filter((line) => line.trim() !== '' && !isBareChordLine(line));

// --- Metadata directives ---

Given(
  'a song whose content starts with {string}, {string}, {string} and {string}',
  function (this: SongBddWorld, d1: string, d2: string, d3: string, d4: string) {
    this.rawContent = [d1, d2, d3, d4, '[C]Morning light'].join('\n');
  }
);

Given('the content ends with a blank line and {string}', function (this: SongBddWorld, directive: string) {
  this.rawContent = `${this.rawContent}\n\n${directive}`;
});

Given('a song whose content declares the author with {string}', function (this: SongBddWorld, directive: string) {
  this.rawContent = `${directive}\n[Am]Hello`;
});

When('the content is parsed', function (this: SongBddWorld) {
  this.parsedMetadata = parseChordPro(this.rawContent);
});

Then('the title is {string} and the author is {string}', function (this: SongBddWorld, title: string, author: string) {
  assert.equal(this.parsedMetadata?.title, title);
  assert.equal(this.parsedMetadata?.author, author);
});

Then('the key is {string} and the capo is {string}', function (this: SongBddWorld, key: string, capo: string) {
  assert.equal(this.parsedMetadata?.key, key);
  assert.equal(this.parsedMetadata?.capo, capo);
});

Then('the cleaned content contains no {string} or {string} directive', function (this: SongBddWorld, a: string, b: string) {
  const cleaned = this.parsedMetadata?.cleanContent ?? '';
  assert.match(cleaned, /\[C\]Morning light/, 'the lyrics are still there');
  for (const directive of [a, b]) {
    assert.ok(!cleaned.toLowerCase().includes(directive), `"${directive}" is still in: ${cleaned}`);
  }
});

Then('the cleaned content still contains {string}', function (this: SongBddWorld, text: string) {
  assert.ok(this.parsedMetadata?.cleanContent.includes(text), `"${text}" is gone`);
});

Then('the author is {string}', function (this: SongBddWorld, author: string) {
  assert.equal(this.parsedMetadata?.author, author);
});

// --- Chords written above the lyrics (fixtures) ---

Given(
  'a song whose content has chord names such as {string}, {string} and {string} aligned above lyric lines',
  function (this: SongBddWorld, a: string, b: string, c: string) {
    this.rawContent = readFixture('DownToTheRiver-chordsOverLyrics.txt');
    const tokens = chordLineTokens(this.rawContent);
    for (const chord of [a, b, c]) assert.ok(tokens.has(chord), `the fixture has no chord line with "${chord}"`);
  }
);

Given('the content contains whitespace-only separator lines and {string} markers', function (this: SongBddWorld, marker: string) {
  assert.ok(linesOf(this.rawContent).some((l) => l !== '' && l.trim() === ''), 'no whitespace-only line');
  assert.ok(linesOf(this.rawContent).includes(marker), `no "${marker}" line`);
});

Given('a lyric line contains the curly apostrophe in {string}', function (this: SongBddWorld, word: string) {
  assert.ok(lyricLines(this.rawContent).some((l) => l.includes(word)), `no lyric line with "${word}"`);
});

Given('the final stanza has a lyric line without a chord line above it', function (this: SongBddWorld) {
  const finalStanza = this.rawContent.trimEnd().split(/\n(?:\s*\n)+/).at(-1) ?? '';
  const first = linesOf(finalStanza)[0];
  assert.ok(first.trim() !== '' && !isBareChordLine(first), `the final stanza starts with "${first}"`);
});

Given(
  'a song whose chord lines contain {string}, {string}, {string}, {string}, {string} and {string}',
  function (this: SongBddWorld, a: string, b: string, c: string, d: string, e: string, f: string) {
    this.rawContent = readFixture('DonneRiccheChordsOverLyrics.txt');
    const tokens = chordLineTokens(this.rawContent);
    for (const chord of [a, b, c, d, e, f]) assert.ok(tokens.has(chord), `the fixture has no chord line with "${chord}"`);
  }
);

Given('a chord line holds several chords such as {string}', function (this: SongBddWorld, line: string) {
  const found = linesOf(this.rawContent).find((l) => l.trim() === line);
  assert.ok(found !== undefined && isBareChordLine(found), `"${line}" is not a chord line of the fixture`);
});

Given(
  'the lyrics contain accented words such as {string}, {string} and {string} and hyphenated syllables such as {string}',
  function (this: SongBddWorld, a: string, b: string, c: string, hyphenated: string) {
    const lyrics = lyricLines(this.rawContent).join('\n');
    for (const word of [a, b, c, hyphenated]) assert.ok(lyrics.includes(word), `no lyric line with "${word}"`);
  }
);

When('the content is converted to ChordPro', function (this: SongBddWorld) {
  this.convertedContent = convertChordsOverLyricsToChordPro(this.rawContent);
});

Then('the converted content contains {string}', function (this: SongBddWorld, expected: string) {
  assert.ok(this.convertedContent.includes(expected), `"${expected}" is not in the converted content`);
});

Then('the final stanza still starts with that lyric line, without chords', function (this: SongBddWorld) {
  const firstLine = (text: string) => linesOf(text.trimEnd().split(/\n(?:\s*\n)+/).at(-1) ?? '')[0];
  assert.equal(firstLine(this.convertedContent), firstLine(this.rawContent));
});

Then('the page marker {string} is kept', function (this: SongBddWorld, marker: string) {
  assert.ok(linesOf(this.convertedContent).includes(marker), `no "${marker}" line after the conversion`);
});

Then('the song counts as having chords', function (this: SongBddWorld) {
  // As pasted (chords above the words) and as converted.
  assert.equal(hasChords(this.rawContent), true);
  assert.equal(hasChords(this.convertedContent), true);
});
