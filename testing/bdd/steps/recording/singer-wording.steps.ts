// Story 4.6.9 (#846) — testing/bdd/features/recording/singer-wording.feature
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DICTIONARIES } from '../../../../lib/i18n';
import { takeStatusPills, type TakeStatusInput } from '../../../../lib/songs/takeStatus';

const en = DICTIONARIES.en as Record<string, string>;

interface World {
  dialog: string;
  take: TakeStatusInput;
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

Given('the owner typed only a name for the singer', function (this: World) {
  this.take = { is_owner: true, singer_name: 'Ana' };
});

Then('the recording shows {string} and that name', function (this: World, status: string) {
  assert.deepEqual(takeStatusPills(this.take).map((p) => en[`recording.status.${p.kind}`]), [status]);
  // The row's meta line names the singer: "Singer: {name}", from the profile or else the typed name.
  const row = readFileSync('components/song/RehearsalDrawer.tsx', 'utf8');
  assert.match(row, /singer_profile\?\.full_name \|\| rec\.singer_name/);
});

Then('no text a user can see contains the word {string}', function (word: string) {
  // Every visible text goes through the dictionaries; keys and code names keep the old word on purpose.
  const stem = word.replace(/ion$/, '');
  const left = Object.entries(en).filter(([, text]) => text.toLowerCase().includes(stem));
  assert.deepEqual(left, []);
});

Given('a recording linked to a singer whose profile could not be read', function (this: World) {
  this.take = { is_owner: true, singer_name: 'Ana', singer_profile_id: 'p1', singer_profile: null };
});

Then('the recording shows no singer status', function (this: World) {
  assert.deepEqual(takeStatusPills(this.take), []);
});
