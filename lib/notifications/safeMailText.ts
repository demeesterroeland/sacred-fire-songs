/**
 * Story 3.6.7 (#674): a display name or a song title is typed by a member and ends up in an e-mail to a
 * stranger. This turns it into text that can be placed in a sentence without becoming a message of its own:
 *   - control, invisible and direction-changing characters are removed (no new line, no spoofed order);
 *   - white space is collapsed and the text is cut at `max` characters (counted as characters, not UTF-16 units);
 *   - text that looks like a link, an e-mail address or a long number (a phone or bank number) is refused.
 * Returns null when nothing usable is left; the caller then uses neutral wording. HTML escaping stays the
 * job of the layout (`escapeHtml`); this function never produces markup.
 */
const LINK_LIKE = /:\/\/|@|\bwww\b|[\p{L}\p{N}-]\.\p{L}{2,}/iu;
// Seven or more digits in a row, with at most one space, dot or dash between two digits.
const LONG_NUMBER = /\d(?:[ .\-]?\d){6,}/u;

export function safeMailText(value: string | null | undefined, max: number): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value
    .normalize('NFKC')
    // Line and paragraph separators and every control/format/surrogate/private-use code point.
    .replace(/[\p{C}\p{Zl}\p{Zp}]/gu, (ch) => (/\s/u.test(ch) ? ' ' : ''))
    .replace(/\s+/gu, ' ')
    .trim();
  if (!cleaned) return null;
  if (LINK_LIKE.test(cleaned) || LONG_NUMBER.test(cleaned)) return null;
  const chars = Array.from(cleaned);
  if (chars.length <= max) return cleaned;
  return `${chars.slice(0, max - 1).join('').trimEnd()}…`;
}
