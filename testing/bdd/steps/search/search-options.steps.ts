// testing/bdd/features/search/search-options.feature (@unit scenarios)
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { categoryDisplayName } from '../../../../lib/taxonomy/categoryName';

Given('the category {string} named {string}', function (this: object, slug: string, name: string) {
  const tree = [{ id: 't1', name, slug, emoji: null, icon_name: null, children: [] }];
  assert.equal(categoryDisplayName(slug, tree, []), name);
});

Then('its chip reads {string}', function (this: object, name: string) {
  assert.equal(categoryDisplayName('spiritual-concepts', [{ id: 't1', name, slug: 'spiritual-concepts', emoji: null, icon_name: null, children: [] }], []), name);
});

Then('a category that is not known yet reads {string} for {string}', function (this: object, readable: string, slug: string) {
  assert.equal(categoryDisplayName(slug, [], []), readable);
});
