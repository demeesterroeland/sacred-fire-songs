// Story 6.2.35 (#779) — testing/bdd/features/navigation/sidebar-suggestions.feature (@unit scenarios).
// Rendered RTL tests live in testing/unit/tests/components/common/SidebarSuggestionsLink.test.tsx.
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { countPaletteClasses } from '../../../../lib/design/paletteAudit';

const ROOT = path.resolve(__dirname, '../../../..');
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

Given('the Sidebar navigation source', function () {});

Then('Sidebar checks isSuggestionReviewer before showing the Link suggestions link', function () {
  const src = read('components/common/Sidebar.tsx');
  assert.match(src, /isSuggestionReviewer/);
});

Then('Sidebar links to {string} with userMenu.linkSuggestions and zero palette classes', function (href: string) {
  const src = read('components/common/Sidebar.tsx');
  assert.ok(src.includes(href), `Sidebar missing link target ${href}`);
  assert.match(src, /userMenu\.linkSuggestions/);
  assert.equal(countPaletteClasses(src), 0, 'Sidebar has palette classes');
});
