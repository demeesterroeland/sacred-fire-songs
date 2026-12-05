/**
 * The one UX v3 e-mail layout (Story 6.2.27, #632): wordmark header, title and body text, one
 * primary button, the action URL as a plain-text link below it, and a muted footer.
 *
 * Pure and dependency-free so it serves both the in-app notification (`email.ts`) and the
 * generated auth templates in `docs/design/emails/` (`emailTemplates.ts`). Tables and inline
 * styles only; no images, web fonts, flex, gradients or shadows. Marker comments
 * (`<!-- primary-button -->` …) name the layout blocks for the tests and for people editing files.
 */
import { EMAIL_COLORS as C, EMAIL_RADIUS_PX } from '@/lib/design/emailTokens';

/** Product name in the header: a brand name, not translated copy. */
export const EMAIL_WORDMARK = 'Sacred Fire Songs';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface EmailLayoutInput {
  /** BCP 47 language of the copy (`<html lang>`). */
  lang: string;
  /** Brand wordmark in the header (text, never an emoji or an image). */
  wordmark: string;
  title: string;
  /** Plain-text paragraphs (escaped here). */
  paragraphs: string[];
  /** Large one-time code box (re-authentication). */
  code?: string;
  /** The one primary button; `url` is also repeated as a plain-text link under it. */
  cta?: { label: string; url: string; fallbackLabel: string };
  /** Muted footer lines; a line may carry a link. */
  footer: Array<{ text: string; link?: { label: string; url: string } }>;
}

const FONT = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

const table = (attrs: string, inner: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${attrs}>${inner}</table>`;

export function renderEmailLayout(input: EmailLayoutInput): string {
  const e = escapeHtml;
  const text = `font-family:${FONT};color:${C.text};`;
  const muted = `font-family:${FONT};color:${C.textMuted};`;

  const paragraphs = input.paragraphs
    .map((p) => `<p style="${text}font-size:16px;line-height:24px;margin:0 0 16px 0;">${e(p)}</p>`)
    .join('\n');

  const code = input.code
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px 0;"><tr><td bgcolor="${C.surface}" style="background-color:${C.surface};border:1px solid ${C.line};border-radius:${EMAIL_RADIUS_PX}px;padding:16px 24px;font-family:${MONO};color:${C.text};font-size:32px;line-height:40px;font-weight:700;letter-spacing:6px;">${e(input.code)}</td></tr></table>`
    : '';

  const cta = input.cta
    ? `<!-- primary-button -->
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px 0;"><tr><td bgcolor="${C.accent}" style="background-color:${C.accent};mso-padding-alt:14px 24px;border-radius:${EMAIL_RADIUS_PX}px;"><a href="${e(input.cta.url)}" style="display:inline-block;padding:14px 24px;font-family:${FONT};font-size:16px;line-height:20px;font-weight:600;color:${C.accentInk};text-decoration:none;">${e(input.cta.label)}</a></td></tr></table>
<!-- /primary-button -->
<!-- fallback-link -->
<p style="${muted}font-size:14px;line-height:22px;margin:0 0 8px 0;">${e(input.cta.fallbackLabel)}</p>
<p style="${text}font-size:14px;line-height:22px;margin:0;word-break:break-all;"><a href="${e(input.cta.url)}" style="color:${C.text};text-decoration:underline;">${e(input.cta.url)}</a></p>
<!-- /fallback-link -->`
    : '';

  const footer = input.footer
    .map((line) => {
      const link = line.link
        ? ` <a href="${e(line.link.url)}" style="color:${C.textMuted};text-decoration:underline;">${e(line.link.label)}</a>`
        : '';
      return `<p style="${muted}font-size:12px;line-height:18px;margin:0 0 8px 0;">${e(line.text)}${link}</p>`;
    })
    .join('\n');

  const inner = [
    `<!-- header -->
<tr><td style="padding:0 0 16px 0;border-bottom:1px solid ${C.line};font-family:${FONT};font-size:18px;line-height:24px;font-weight:700;color:${C.text};">${e(input.wordmark)}</td></tr>`,
    `<!-- body -->
<tr><td style="padding:32px 0 8px 0;">
<h1 style="${text}font-size:24px;line-height:32px;font-weight:700;margin:0 0 16px 0;">${e(input.title)}</h1>
${paragraphs}
${code}
${cta}
</td></tr>`,
    `<!-- footer -->
<tr><td style="padding:24px 0 0 0;border-top:1px solid ${C.line};">
${footer}
</td></tr>`,
  ].join('\n');

  return `<!doctype html>
<html lang="${e(input.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${e(input.title)}</title>
</head>
<body style="margin:0;padding:0;background-color:${C.bg};">
${table(` bgcolor="${C.bg}" style="background-color:${C.bg};"`, `<tr><td align="center" style="padding:32px 16px;">
<!--[if mso]><table role="presentation" width="520" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
${table(' style="max-width:520px;"', `\n${inner}\n`)}
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>`)}
</body>
</html>
`;
}
