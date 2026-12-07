// #845: testing/bdd/features/auth/new-member-registration.feature
// The routing rules; the routes, form and pages are in testing/unit/tests/{app,components}/auth/.
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import * as registration from '../../../../lib/auth/registration';

interface World {
  next: string;
  fullName: string | null;
  address: string;
}

const returnPageOf = (address: string) =>
  registration.afterRegistrationPath(new URL(address, 'http://localhost').searchParams.get('next'));

Given('a guest signed up from {string}', function (this: World, next: string) {
  this.next = next;
});
When('they open the confirmation link', function (this: World) {
  this.address = registration.finishRegistrationHref(this.next);
});
Given('a new member whose address is confirmed and who has no name yet', function (this: World) {
  this.fullName = null;
});
Given('a member with a name', function (this: World) {
  this.fullName = 'Ann';
});
When('they sign in with their password on the way to {string}', async function (this: World, next: string) {
  const { signInDestination } = registration as unknown as {
    signInDestination?: (client: unknown, next: string) => Promise<string>;
  };
  assert.equal(typeof signInDestination, 'function', 'sign-in decides where the person goes');
  const profile = { full_name: this.fullName };
  this.address = await signInDestination!(
    {
      auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
      from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: profile, error: null }) }) }) }),
    },
    next,
  );
});
Then(/^they are asked for their name(?: first)?$/, function (this: World) {
  assert.equal(new URL(this.address, 'http://localhost').pathname, '/auth/finish-registration');
});
Then('after saving it they are on {string}', function (this: World, expected: string) {
  assert.equal(returnPageOf(this.address), expected);
});
Then('they are not asked for their name and are on {string}', function (this: World, expected: string) {
  assert.equal(this.address, expected);
});
