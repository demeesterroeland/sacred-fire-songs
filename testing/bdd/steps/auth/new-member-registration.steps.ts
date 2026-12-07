// #845: testing/bdd/features/auth/new-member-registration.feature
// The routing rules; the routes, form and pages are in testing/unit/tests/{app,components}/auth/.
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import * as registration from '../../../../lib/auth/registration';
import { changePassword } from '../../../../lib/auth/changePassword';
import { needsInvitePassword } from '../../../../lib/auth/invitePassword';

interface World {
  next: string;
  fullName: string | null;
  address: string;
  account: Account;
}

type Metadata = Record<string, unknown>;
interface Account {
  id: string;
  email: string;
  invited_at: string;
  app_metadata: Metadata;
  user_metadata: Metadata;
}

const invited = (appMetadata: Metadata): Account => ({
  id: 'u1',
  email: 'mia@sfs.example',
  invited_at: '2026-12-05T12:00:00Z',
  app_metadata: appMetadata,
  user_metadata: {},
});

// The auth server merges `user_metadata`; both the person's own update and the admin update send it.
const authDoubleFor = (account: Account) => ({
  getUser: async () => account,
  userAuth: {
    updateUser: async ({ data }: { data?: Metadata }) => {
      Object.assign(account.user_metadata, data);
      return { error: null };
    },
    signInWithPassword: async () => ({ error: null }),
  },
  admin: {
    auth: {
      admin: {
        updateUserById: async (_id: string, attrs: { user_metadata?: Metadata }) => {
          Object.assign(account.user_metadata, attrs.user_metadata);
          return { error: null };
        },
      },
    },
  },
  passwordMatchesCurrent: async () => ({ kind: 'different' as const }),
});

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
Given('an invited member without a name who got a one-time password', function (this: World) {
  this.account = invited({ must_change_password: true });
});
Given('an invited member without a name who asked for a password reset', function (this: World) {
  this.account = invited({});
});
When('they choose their own password', async function (this: World) {
  const result = await changePassword(
    authDoubleFor(this.account) as unknown as Parameters<typeof changePassword>[0],
    'My-own#Pass-2026',
  );
  assert.equal(result.ok, true);
});
Then('the name step does not ask them for a password', function (this: World) {
  assert.equal(needsInvitePassword(this.account), false);
});
Then('the name step only says that the name is missing', function (this: World) {
  assert.equal(new URL(this.address, 'http://localhost').searchParams.get('asked'), 'sign-in');
});
