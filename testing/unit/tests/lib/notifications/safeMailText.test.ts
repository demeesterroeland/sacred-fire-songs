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
});
