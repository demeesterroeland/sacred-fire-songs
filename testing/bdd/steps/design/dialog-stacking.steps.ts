// #844 — testing/bdd/features/design/dialog-stacking.feature (@unit scenarios).
// Rendered tests live in testing/unit/tests/components/ui/dialogStacking.test.tsx.
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '../../../..');
const source = new WeakMap<object, string>();

/** An overlay element (Radix, or the shared DialogOverlay) with children: its closing tag comes after the content. */
const WRAPPING_OVERLAY = /<(DialogPrimitive\.Overlay|DialogOverlay)\b[^>]*(?<!\/)>[\s\S]*?<DialogPrimitive\.Content\b[\s\S]*?<\/\1>/;

Given('the source of {string}', function (this: object, file: string) {
  source.set(this, fs.readFileSync(path.join(ROOT, file), 'utf8'));
});

Then('its overlay wraps its content', function (this: object) {
  assert.match(source.get(this)!, WRAPPING_OVERLAY, 'the content is a sibling of the overlay, not its child');
});

Then('every Radix dialog in {string} and {string} wraps its content in its overlay', function (first: string, second: string) {
  const modals = [first, second]
    .flatMap((dir) => fs.readdirSync(path.join(ROOT, dir), { recursive: true, encoding: 'utf8' }).map((f) => path.join(dir, f)))
    .filter((file) => file.endsWith('.tsx'))
    .map((file) => ({ file, src: fs.readFileSync(path.join(ROOT, file), 'utf8') }))
    .filter(({ src }) => src.includes('<DialogPrimitive.Content'));
  assert.ok(modals.length >= 3, `expected the dialog, the sheet and the delete confirmation, found ${modals.length}`);
  const beside = modals.filter(({ src }) => !WRAPPING_OVERLAY.test(src)).map(({ file }) => file);
  assert.deepEqual(beside, [], 'these render the content as a sibling of the overlay');
});
