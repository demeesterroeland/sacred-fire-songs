// Story 6.1.42 (#768) — testing/bdd/features/auth/password-visibility.feature (@unit scenarios).
// Rendered RTL interaction tests live in testing/unit/tests/components/auth/passwordVisibility.test.tsx.
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { countPaletteClasses } from '../../../../lib/design/paletteAudit';
import { DICTIONARIES, SUPPORTED_LOCALES } from '../../../../lib/i18n';

const ROOT = path.resolve(__dirname, '../../../..');
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const PASSWORD_FORMS = [
  'components/login-form.tsx',
  'components/sign-up-form.tsx',
  'components/finish-registration-form.tsx',
  'components/update-password-form.tsx',
  'app/auth/update-password/page.tsx',
  'components/account/settings/SecuritySettings.tsx',
];

Given('every password form in the app', function () {});

Then('none uses a raw type="password" input directly', function () {
  for (const file of PASSWORD_FORMS) {
    const src = read(file);
    assert.doesNotMatch(src, /type=["']password["']/, `${file} should use PasswordInput instead of raw type="password"`);
    assert.match(src, /PasswordInput/, `${file} should render PasswordInput`);
  }
});

Then('the shared PasswordInput uses semantic tokens and translated labels in all 8 locales', function () {
  const src = read('components/ui/password-input.tsx');
  assert.equal(countPaletteClasses(src), 0, 'PasswordInput has palette classes');
  assert.match(src, /size-tap/);
  assert.match(src, /settings\.security\.showPassword/);
  assert.match(src, /settings\.security\.hidePassword/);
  for (const locale of SUPPORTED_LOCALES) {
    const d = DICTIONARIES[locale] as Record<string, string>;
    assert.ok(d['settings.security.showPassword'], `${locale}: missing settings.security.showPassword`);
    assert.ok(d['settings.security.hidePassword'], `${locale}: missing settings.security.hidePassword`);
  }
});
