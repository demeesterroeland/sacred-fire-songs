// testing/bdd/features/reader/version-address.feature (@unit scenarios)
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { versionSearch } from '../../../../lib/songs/versionSwitch';

interface State {
  search: string;
}
const state = new WeakMap<object, State>();
const get = (w: object): State => {
  let s = state.get(w);
  if (!s) {
    s = { search: '' };
    state.set(w, s);
  }
  return s;
};

Given('a song page without parameters', function (this: object) {
  get(this).search = '';
});

When('I switch the page to the second version', function (this: object) {
  const s = get(this);
  s.search = versionSearch(s.search, 'v2', false);
});

Then('the address ends in {string}', function (this: object, tail: string) {
  assert.equal(get(this).search, tail);
});

When('I switch the page to the first version', function (this: object) {
  const s = get(this);
  s.search = versionSearch(s.search, 'v1', true);
});

Then('the address has no parameters', function (this: object) {
  assert.equal(get(this).search, '');
});

Given('a song opened with a recording link', function (this: object) {
  get(this).search = '?recording=r1';
});

When('I switch to another version', function (this: object) {
  const s = get(this);
  s.search = versionSearch(s.search, 'v2', false);
});

Then('the address holds the version and no recording', function (this: object) {
  assert.equal(get(this).search, '?version=v2');
});

Then('a reload shows that version', function (this: object) {
  assert.ok(new URLSearchParams(get(this).search).get('version') === 'v2');
});
