/**
 * Story 3.6.7 (#674): a display name or a song title is typed by a member and ends up in an e-mail to a
 * stranger. This turns it into text that can be placed in a sentence without becoming a message of its own:
 *   - control, invisible and direction-changing characters are removed (no new line, no spoofed order), and so
 *     is every default-ignorable code point (a joiner or variation selector next to a dot hides a link);
 *   - white space is collapsed and the text is cut at `max` characters (counted as characters, not UTF-16 units);
 *   - text that looks like a link, an e-mail address or a long number (a phone or bank number) is refused.
 * Returns null when nothing usable is left; the caller then uses neutral wording. HTML escaping stays the
 * job of the layout (`escapeHtml`); this function never produces markup.
 */
// A link scheme, an address, "www", or a dot (also the ideographic full stop) with something that is not white
// space or a dot before it and two letters after it: "evil.com", "I❤.ws". Also catches "St.Germain" and
// "1.Canto" (no space after the dot): the neutral wording is harmless, "St. Germain" with a space stays.
const LINK_LIKE = /:\/\/|@|\bwww\b|[^\s.][.\u3002]\p{L}{2,}/iu;
// Seven or more digits of any script, with at most three spaces, dots, dashes, slashes, brackets, plus signs
// or underscores between two digits ("12/34/56/78", "0475 - 12 - 34 - 56", Arabic-Indic digits).
const LONG_NUMBER = /\p{Nd}(?:[\s.\-/()+_]{0,3}\p{Nd}){6,}/u;

export function safeMailText(value: string | null | undefined, max: number): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value
    .normalize('NFKC')
    // Line and paragraph separators and every control/format/surrogate/private-use code point.
    .replace(/[\p{C}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}]/gu, (ch) => (/\s/u.test(ch) ? ' ' : ''))
    .replace(/\s+/gu, ' ')
    .trim();
  if (!cleaned) return null;
  if (LINK_LIKE.test(cleaned) || LONG_NUMBER.test(cleaned)) return null;
  const chars = Array.from(cleaned);
  if (chars.length <= max) return cleaned;
  return `${chars.slice(0, max - 1).join('').trimEnd()}…`;
}
