/**
 * Regenerates docs/design/emails/*.html from lib/notifications/emailTemplates.ts (Story 6.2.27, #632).
 * Run: npm run emails:build
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACCOUNT_DELETION_REFERENCES, AUTH_EMAIL_TEMPLATES, RECORDING_SHARED_REFERENCE, SINGER_INVITE_REFERENCE, renderTemplate } from '../../lib/notifications/emailTemplates';

const dir = join(process.cwd(), 'docs/design/emails');
mkdirSync(dir, { recursive: true });
const files: Array<[file: string, html: string]> = [
  ...AUTH_EMAIL_TEMPLATES.map((t): [string, string] => [t.file, renderTemplate(t)]),
  ['recording-shared.html', RECORDING_SHARED_REFERENCE],
  ['singer-invite.html', SINGER_INVITE_REFERENCE],
  ...Object.entries(ACCOUNT_DELETION_REFERENCES),
];
for (const [file, html] of files) writeFileSync(join(dir, file), html);
console.log(`wrote ${files.length} e-mail files to docs/design/emails/`);
