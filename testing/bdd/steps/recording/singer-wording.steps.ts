// Story 4.6.9 (#846) — testing/bdd/features/recording/singer-wording.feature
import { When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DICTIONARIES } from '../../../../lib/i18n';

const en = DICTIONARIES.en as Record<string, string>;

interface World {
  dialog: string;
}

/** The English text of every `t("…")` call in a component source, found by the element that shows it. */
const textIn = (source: string, pattern: RegExp): string => {
  const key = pattern.exec(source)?.[1];
  assert.ok(key, `no translation key matches ${pattern}`);
  return en[key];
};

When('the owner opens the singer dialog of a recording', function (this: World) {
  this.dialog = readFileSync('components/song/RecordingAttributionModal.tsx', 'utf8');
});

Then('the title is {string} and the button is {string}', function (this: World, title: string, button: string) {
  assert.equal(textIn(this.dialog, /<DialogTitle[\s\S]*?t\("([^"]+)"\)[\s\S]*?<\/DialogTitle>/), title);
  assert.equal(textIn(this.dialog, /variant="primary"[\s\S]*?isSubmitting &&[\s\S]*?t\("([^"]+)"\)/), button);
});
