// testing/bdd/features/i18n/translated-messages.feature (@unit scenarios)
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { actionErrorMessage } from '../../../../lib/errors/actionError';
import { errorKey } from '../../../../lib/errors/errorCode';
import { authNoticeKey } from '../../../../lib/auth/notice';
import { DICTIONARIES, SUPPORTED_LOCALES } from '../../../../lib/i18n';

interface State {
  authError?: { code: string; message: string };
  param?: string;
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

const dict = (l: string) => DICTIONARIES[l as keyof typeof DICTIONARIES] as Record<string, string>;

Then('every language has the keys for the favourite toasts, the delete error, the rename toast and the settings intro', function () {
  const keys = ['favorites.toast.added', 'favorites.toast.removed', 'favorites.toast.view', 'song.delete.failed', 'playlists.rename.success', 'settings.pageIntro'];
  for (const locale of SUPPORTED_LOCALES) {
    const dict = DICTIONARIES[locale] as Record<string, string>;
    for (const k of keys) assert.ok(dict[k], `${locale}: ${k}`);
  }
});

Given('a server answer {string} and a raw database message', function (answer: string) {
  assert.equal(answer, 'Playlist not found'); // both answers are checked in the Then step
});

Then('the first is shown as its translated message and the second as the generic message', function () {
  const t = (k: string) => `T:${k}`;
  assert.equal(actionErrorMessage('Playlist not found', t), 'T:errors.playlistNotFound');
  assert.equal(actionErrorMessage('duplicate key value violates unique constraint "playlists_pkey"', t), 'T:errors.generic');
});

Given('the authentication service answers {string}', function (this: object, code: string) {
  get(this).authError = { code, message: 'Invalid login credentials' };
});

Then('the person reads the translated sentence for wrong credentials', function (this: object) {
  assert.equal(errorKey(get(this).authError), 'errors.auth.invalidCredentials');
  for (const l of SUPPORTED_LOCALES) assert.ok(dict(l)['errors.auth.invalidCredentials'], l);
});

Then('the raw service message is never shown', function (this: object) {
  for (const l of SUPPORTED_LOCALES) assert.notEqual(dict(l)['errors.auth.invalidCredentials'], get(this).authError?.message);
});

Given('an address with a message parameter that is not a known code', function (this: object) {
  get(this).param = 'Zebra crossing text 12345';
});

Then('the page shows the default text and not the parameter', function (this: object) {
  assert.equal(authNoticeKey(get(this).param), 'auth.error.default');
});

When('the message parameter is {string}', function (this: object, value: string) {
  get(this).param = value;
});

Then('the page shows the translated sentence', function (this: object) {
  assert.equal(authNoticeKey(get(this).param), 'auth.notice.loginRequired');
  for (const l of SUPPORTED_LOCALES) assert.ok(dict(l)['auth.notice.loginRequired'], l);
});
