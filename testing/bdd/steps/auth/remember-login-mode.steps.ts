// Story 6.1.43 (#770) — testing/bdd/features/auth/remember-login-mode.feature (@unit scenarios).
// Rendered RTL and Server Component checks live in testing/unit/tests/auth/loginMode.test.tsx.
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '../../../..');

interface LoginModeWorld {
  cookieHeader?: string;
  serialized?: string;
}

async function loadHelper() {
  const modPath = path.join(ROOT, 'lib/auth/loginMode.ts');
  assert.ok(fs.existsSync(modPath), 'lib/auth/loginMode.ts must exist');
  return (await import('../../../../lib/auth/loginMode')) as typeof import('../../../../lib/auth/loginMode');
}

Given('no login mode cookie is set', function (this: LoginModeWorld) {
  this.cookieHeader = '';
});

Given('the cookie sets {string} to {string}', function (this: LoginModeWorld, name: string, value: string) {
  this.cookieHeader = `${name}=${value}`;
});

When('the user switches the login mode to {string}', async function (this: LoginModeWorld, mode: string) {
  const { serializeLoginModeCookie } = await loadHelper();
  this.serialized = serializeLoginModeCookie(mode as 'magic-link' | 'password');
  this.cookieHeader = this.serialized.split(';')[0];
});

Then('the resolved login mode is {string}', async function (this: LoginModeWorld, expected: string) {
  const { readLoginModeCookie } = await loadHelper();
  assert.equal(readLoginModeCookie(this.cookieHeader ?? ''), expected);
});

Then(
  'the serialized cookie sets {string} to {string} with SameSite=Lax and one-year max age',
  function (this: LoginModeWorld, name: string, value: string) {
    assert.ok(this.serialized, 'cookie was not serialized');
    assert.match(this.serialized, new RegExp(`^${name}=${value};`));
    assert.match(this.serialized, /Path=\//);
    assert.match(this.serialized, /Max-Age=31536000/);
    assert.match(this.serialized, /SameSite=Lax/);
  },
);

Then('the serialized cookie sets {string} to {string}', function (this: LoginModeWorld, name: string, value: string) {
  assert.ok(this.serialized, 'cookie was not serialized');
  assert.match(this.serialized, new RegExp(`^${name}=${value};`));
});

Then('reading that cookie resolves the login mode as {string}', async function (this: LoginModeWorld, expected: string) {
  const { readLoginModeCookie } = await loadHelper();
  assert.equal(readLoginModeCookie(this.cookieHeader ?? ''), expected);
});
