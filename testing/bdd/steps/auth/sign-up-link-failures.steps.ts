// #715: testing/bdd/features/auth/sign-up-link-failures.feature
// The wording the error page picks; the redirect of /auth/confirm is in testing/unit/tests/app/auth/confirm/.
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { authErrorPath, errorKeyForRedirect, SIGNUP_FLOW } from '../../../../lib/auth/notice';
import en from '../../../../messages/en';

interface World {
  address: string;
  sentence: string;
}

Given('a sign-up link whose code cannot be exchanged in this browser', function (this: World) {
  this.address = authErrorPath(null, SIGNUP_FLOW, '/songs/abc');
});
Given('a sign-up link that is already used or expired', function (this: World) {
  this.address = authErrorPath('otp_expired', SIGNUP_FLOW, '/songs/abc');
});
Given('a sign-up error page address with a reason nobody knows', function (this: World) {
  this.address = '/auth/error?reason=made_up_code&flow=signup';
});
When('the error page words it', function (this: World) {
  const url = new URL(this.address, 'http://localhost');
  this.sentence = en[errorKeyForRedirect(url.searchParams.get('reason'), url.searchParams.get('flow'))];
});
Then('it says the address may already be confirmed', function (this: World) {
  assert.match(this.sentence, /address may already be confirmed/);
});
Then('it says to try signing in', function (this: World) {
  assert.match(this.sentence, /Try signing in/);
});
Then('it says the link has expired or was already used', function (this: World) {
  assert.match(this.sentence, /expired or was already used/);
});
Then('it says to try signing in first', function (this: World) {
  assert.match(this.sentence, /Try signing in first/);
});
Then('it does not say the address is confirmed', function (this: World) {
  assert.doesNotMatch(this.sentence, /address is confirmed|has been confirmed/);
});
