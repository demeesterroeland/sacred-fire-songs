// testing/bdd/features/reader/section-labels.feature (@unit scenarios)
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { hasChords } from '../../../../lib/chordProParsing';
import { parseChordProForDisplay } from '../../../../lib/chordUtils';

interface State {
  versions: Array<{ content_chordpro: string }>;
  chorusLine: string;
  chordLines?: string[];
}
const state = new WeakMap<object, State>();
const get = (w: object): State => {
  let s = state.get(w);
  if (!s) {
    s = { versions: [], chorusLine: '' };
    state.set(w, s);
  }
  return s;
};

Given('the versions {string} with lyrics, {string} with lyrics and {string} with lyrics', function (this: object, a: string, b: string, c: string) {
  get(this).versions = [a, b, c].map((tag) => ({ content_chordpro: `${tag}la la` }));
});

Then('only the version with {string} has chords', function (this: object, tag: string) {
  const has = get(this).versions.map((v) => hasChords(v.content_chordpro));
  assert.deepEqual(
    get(this).versions.map((v) => v.content_chordpro.startsWith(tag)),
    has,
  );
});

Given('a line that holds only {string}', function (this: object, line: string) {
  get(this).chorusLine = line;
});

Then('the reader shows it as plain text, with chords on or off', function (this: object) {
  const items = parseChordProForDisplay(get(this).chorusLine).flatMap((s) => s.lines.flatMap((l) => l.items));
  assert.deepEqual(items.map((i) => i.comment), ['Chorus']);
  assert.ok(items.every((i) => !i.chords));
});

Given('a line holding only {string} or {string}', function (this: object, a: string, b: string) {
  get(this).chordLines = [a, b];
});

Then('it stays in the chord row', function (this: object) {
  for (const line of get(this).chordLines ?? []) {
    const items = parseChordProForDisplay(line).flatMap((s) => s.lines.flatMap((l) => l.items));
    assert.ok(items.some((i) => i.chords), line);
    assert.ok(items.every((i) => i.comment === undefined), line);
  }
});

Then('a line holding only {string}, {string}, {string}, {string} shows as text', function (this: object, a: string, b: string, c: string, d: string) {
  for (const line of [a, b, c, d]) {
    const items = parseChordProForDisplay(line).flatMap((s) => s.lines.flatMap((l) => l.items));
    assert.ok(items.every((i) => !i.chords) && items.some((i) => i.comment !== undefined), line);
  }
});
