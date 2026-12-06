// Chore 9.1.13 (#695): properties of the display parser that must hold for every input (L2, pure logic).
import fc from 'fast-check';
import { describe, expect, it, vi } from 'vitest';
import { parseChordProForDisplay, type ChordProItem, type ChordProSection } from '@/lib/chordUtils';
import { PROPERTY_RUN, anyText } from '../../../support/chordArbitraries';

describe('parsing a song for the screen', () => {
  it('never throws, whatever the text', () => {
    // A text the library cannot read is logged and shows as empty; keep the log out of the test output.
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      fc.assert(
        fc.property(anyText, (text) => {
          expect(Array.isArray(parseChordProForDisplay(text))).toBe(true);
        }),
        PROPERTY_RUN,
      );
    } finally {
      log.mockRestore();
    }
  });
});
