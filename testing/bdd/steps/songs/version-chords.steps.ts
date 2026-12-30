// testing/bdd/features/songs/version-chords.feature (@unit scenarios)
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { songFlags, versionHasChords } from '../../../../lib/songs/versionFlags';

interface State {
  versions: Array<{ content_chordpro: string }>;
}
const state = new WeakMap<object, State>();
const get = (w: object): State => {
  let s = state.get(w);
  if (!s) {
    s = { versions: [] };
    state.set(w, s);
  }
  return s;
};

Given('a song whose Original has chords and whose Simplified is lyrics only', function (this: object) {
  get(this).versions = [{ content_chordpro: '[E]Fire in the [A]night' }, { content_chordpro: 'Fire in the night' }];
});

Then('the song is flagged as having chords', function (this: object) {
  assert.equal(songFlags(get(this).versions).has_chords, true);
});

Then('the Original offers the Chords switch and transpose', function (this: object) {
  assert.equal(versionHasChords(get(this).versions[0]), true);
});

Then('the Simplified offers neither', function (this: object) {
  assert.equal(versionHasChords(get(this).versions[1]), false);
});
