/**
 * Colours for e-mails (Story 6.2.27, #632).
 *
 * E-mail clients do not support CSS custom properties, so the UX v3 tokens are inlined as hex
 * values. These are the *light* values of `app/styles/sober.css` (most clients force or invert
 * dark mode, so e-mails are light by default and set an explicit background on every text
 * container). A unit test (`emailTemplates.test.ts`) fails when a value drifts from the CSS.
 */
export const EMAIL_COLORS = {
  /** `--bg`: page background. */
  bg: '#fbfaf9',
  /** `--surface`: the code box. */
  surface: '#f3f2f0',
  /** `--line`: hairlines. */
  line: '#e0ddd9',
  /** `--text`: title and body. */
  text: '#1a1918',
  /** `--text-muted`: footer and secondary lines. */
  textMuted: '#5c5853',
  /** `--accent`: the one hue, used for the primary button only. */
  accent: '#c23a0c',
  /** `--accent-ink`: text on the accent button. */
  accentInk: '#ffffff',
} as const;

/** `--r-control`: button radius in px. */
export const EMAIL_RADIUS_PX = 6;
