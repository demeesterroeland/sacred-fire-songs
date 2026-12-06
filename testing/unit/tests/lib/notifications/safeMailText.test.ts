// Story 3.6.7 (#674): names and titles in the invitation are user input sent to a stranger.
import { describe, expect, it } from 'vitest';
import { safeMailText } from '@/lib/notifications/safeMailText';

describe('safeMailText', () => {
  it('keeps an ordinary name and song title as they are', () => {
    expect(safeMailText('Ana María', 50)).toBe('Ana María');
    expect(safeMailText('Wachuma Song (live)', 80)).toBe('Wachuma Song (live)');
  });

  it('returns null for something that is not text or is empty after cleaning', () => {
    expect(safeMailText(null, 50)).toBeNull();
    expect(safeMailText(undefined, 50)).toBeNull();
    expect(safeMailText('   \n\t ', 50)).toBeNull();
    expect(safeMailText('\u0000​‮', 50)).toBeNull();
  });

  it('removes line breaks and control characters, so nothing can start a new header or line', () => {
    expect(safeMailText('Ana\r\nBcc: victim', 80)).toBe('Ana Bcc: victim');
  });

  it('removes invisible and direction-changing characters', () => {
    expect(safeMailText('A‮na​', 50)).toBe('Ana');
  });

  it('collapses runs of whitespace', () => {
    expect(safeMailText('  Ana    María  ', 50)).toBe('Ana María');
  });

  it('cuts a long text at the limit and marks it', () => {
    const out = safeMailText('x'.repeat(200), 20);
    expect(out).toBe(`${'x'.repeat(19)}…`);
  });

  it('counts characters, not UTF-16 units, so an emoji is never cut in half', () => {
    const out = safeMailText('🔥'.repeat(30), 10);
    expect(out).toBe(`${'🔥'.repeat(9)}…`);
  });

  it.each([
    'Visit http://evil.example/win',
    'see evil.example',
    'www.evil',
    'mail me: bad@example.org',
    'hxxp://evil',
    'Call 0031 6 1234 5678 now',
  ])('refuses text that could carry a link, an address or a phone number: %s', (input) => {
    expect(safeMailText(input, 200)).toBeNull();
  });

  it('allows an abbreviation with a space and a number with a dot', () => {
    expect(safeMailText('Dr. Smith', 50)).toBe('Dr. Smith');
    expect(safeMailText('Vol. 2', 50)).toBe('Vol. 2');
    expect(safeMailText('Take 2.5', 50)).toBe('Take 2.5');
  });

  it('returns null for an e-mail address used as a display name', () => {
    expect(safeMailText('ana@example.org', 50)).toBeNull();
  });

  // Review M4 of #842: ways round the link filter.
  it.each([
    ['an emoji domain', 'I❤.ws'],
    ['an emoji domain in a sentence', 'visit 💩.la now'],
    ['an invisible joiner next to the dot (U+034F)', 'evil\u034F.com'],
    ['a variation selector next to the dot (U+FE0F)', 'evil.\uFE0Fcom'],
    ['a Mongolian free variation selector (U+180B)', 'evil\u180B.com'],
    ['an ideographic full stop', 'evil\u3002com'],
    ['a halfwidth ideographic full stop', 'evil\uFF61com'],
    ['a fullwidth full stop', 'evil\uFF0Ecom'],
    ['a one dot leader', 'evil\u2024com'],
    ['a hangul filler next to the dot', 'evil\u3164.com'],
  ])('refuses a domain written with %s', (_label, input) => {
    expect(safeMailText(input, 200)).toBeNull();
  });

  it.each([
    ['numbers with slashes', '12/34/56/78'],
    ['a phone number with spaced dashes', '0475 - 12 - 34 - 56'],
    ['a phone number with brackets and a plus', '+32 (0)475 12 34 56'],
    ['Arabic-Indic digits', '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667'],
    ['Devanagari digits', '\u0966\u0967\u0968\u0969\u096A\u096B\u096C\u096D'],
    ['fullwidth digits', '\uFF11\uFF12\uFF13\uFF14\uFF15\uFF16\uFF17'],
    ['Arabic-Indic digits with dashes', '\u0660\u0661-\u0662\u0663-\u0664\u0665-\u0666\u0667'],
  ])('refuses a long number written with %s', (_label, input) => {
    expect(safeMailText(input, 200)).toBeNull();
  });

  it.each([
    'José María',
    'Zoë Kravitz',
    "O'Brien",
    'D\u2019Arcy',
    "Amélie L'Hôte",
    "Sant'Anna",
    'João Gilberto',
    'Jan van der Laan',
    'Анна Петрова',
    'Ёжик в тумане',
    'Mama Quilla',
    'Ñawpa Wayra',
    'Ruiz Cáceres',
    'Müller-Lüdenscheidt',
    'St. Germain',
    'J. Smith',
    'J.R. Smith',
    'Grandmother... Moon',
    'Om (2.0)',
    'Moon. Sun',
    'Ave Maria (Op. 52)',
    'Canto 1',
    'Song of 3 Winds',
    'Psalm 23',
  ])('keeps an ordinary name or title intact: %s', (input) => {
    expect(safeMailText(input, 80)).toBe(input);
  });
});
