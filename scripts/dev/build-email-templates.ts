/**
 * Regenerates docs/design/emails/*.html from lib/notifications/emailTemplates.ts (Story 6.2.27, #632).
 * Run: npm run emails:build
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AUTH_EMAIL_TEMPLATES, RECORDING_SHARED_REFERENCE, SINGER_INVITE_REFERENCE, renderTemplate } from '../../lib/notifications/emailTemplates';

const dir = join(process.cwd(), 'docs/design/emails');
mkdirSync(dir, { recursive: true });
for (const t of AUTH_EMAIL_TEMPLATES) writeFileSync(join(dir, t.file), renderTemplate(t));
writeFileSync(join(dir, 'recording-shared.html'), RECORDING_SHARED_REFERENCE);
writeFileSync(join(dir, 'singer-invite.html'), SINGER_INVITE_REFERENCE);
console.log(`wrote ${AUTH_EMAIL_TEMPLATES.length + 2} e-mail files to docs/design/emails/`);
