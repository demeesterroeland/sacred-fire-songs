// testing/bdd/features/design/amounts.feature (@unit scenarios)
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { formatCount } from '../../../../lib/format/count';

interface State {
  count?: number;
}
const state = new WeakMap<object, State>();
const get = (w: object): State => {
  let s = state.get(w);
  if (!s) {
    s = {};
    state.set(w, s);
  }
  return s;
};

Given('a category {string} that holds {int} songs', function (this: object, _name: string, n: number) {
  get(this).count = n;
});

Then('its amount reads {string}', function (this: object, text: string) {
  assert.equal(formatCount(get(this).count ?? 0), text);
});
