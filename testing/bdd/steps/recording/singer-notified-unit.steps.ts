import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { addedAsSingerNotificationText } from '../../../../lib/notifications/addedAsSinger';
import { ownProfileHref } from '../../../../lib/users/ownProfile';
import { DICTIONARIES } from '../../../../lib/i18n';

// Story 4.6.10 (#848): @unit steps for what the bell shows and where it leads.

const ANA = 'ana-1';

interface State {
  metadata: { actor_name: string; recording_count: number };
  text?: string;
  href?: string;
}

const state = new WeakMap<object, State>();

Given('a notification that Bart added Ana as singer on {int} recordings', function (this: object, count: number) {
  state.set(this, { metadata: { actor_name: 'Bart', recording_count: count } });
});

When('Ana opens it', function (this: object) {
  const s = state.get(this)!;
  const { key, params } = addedAsSingerNotificationText(s.metadata, 'Unnamed member');
  s.text = (DICTIONARIES.en[key] as string).replace(/\{(\w+)\}/g, (_, n) => String(params[n]));
  s.href = ownProfileHref(ANA);
});

Then('it reads that Bart added her as singer on {int} recordings', function (this: object, count: number) {
  assert.equal(state.get(this)!.text, `Bart added you as singer on ${count} recordings.`);
});

Then('it leads to her own profile page', function (this: object) {
  assert.equal(state.get(this)!.href, `/users/${ANA}`);
});
