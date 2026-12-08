// testing/bdd/features/navigation/legal-pages.feature (@unit scenarios)
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { readOperator } from '../../../../lib/legal/operator';
import { DICTIONARIES } from '../../../../lib/i18n';

interface State {
  env: Record<string, string>;
}
const state = new WeakMap<object, State>();
const get = (w: object): State => {
  let s = state.get(w);
  if (!s) {
    s = { env: {} };
    state.set(w, s);
  }
  return s;
};

const dict = (l: string) => DICTIONARIES[l as keyof typeof DICTIONARIES] as Record<string, string>;

Given('the operator variables are not set', function (this: object) {
  get(this).env = {};
});

Then('the operator is empty and the page says no contact details are configured', function (this: object) {
  assert.deepEqual(readOperator(get(this).env), { name: null, email: null });
  assert.ok(dict('en')['legal.operator.none'].includes('has not configured contact details'));
});

Given('OPERATOR_NAME is {string} and OPERATOR_CONTACT_EMAIL is {string}', function (this: object, name: string, email: string) {
  get(this).env = { OPERATOR_NAME: name, OPERATOR_CONTACT_EMAIL: email };
});

Then('the operator has that name and that email', function (this: object) {
  assert.deepEqual(readOperator(get(this).env), { name: 'Example Songs Circle', email: 'privacy@example.org' });
});
