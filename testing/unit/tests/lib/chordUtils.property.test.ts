// Chore 9.1.13 (#695): properties of the display parser that must hold for every input (L2, pure logic).
import fc from 'fast-check';
import { describe, expect, it, vi } from 'vitest';
import { parseChordProForDisplay, type ChordProItem, type ChordProSection } from '@/lib/chordUtils';
import { PROPERTY_RUN, anyText, bracketChords, chordProSong, withoutBrackets } from '../../../support/chordArbitraries';

/** Writes parsed sections back as ChordPro. The app has no serialiser; this one is only what the round trip needs. */
function serialise(sections: ChordProSection[]): string {
  const item = (i: ChordProItem) =>
    i.comment !== undefined ? `{${i.italic ? 'ci' : 'c'}: ${i.comment}}` : `${i.chords ? `[${i.chords}]` : ''}${i.lyrics ?? ''}`;
  return sections.map((s) => s.lines.map((l) => l.items.map(item).join('')).join('\n')).join('\n\n');
}

const itemsOf = (sections: ChordProSection[]) => sections.flatMap((s) => s.lines).flatMap((l) => l.items);
/** `italic: false` and no `italic` mean the same to the reader. */
const normalised = (sections: ChordProSection[]) =>
  sections.map((s) => ({ ...s, lines: s.lines.map((l) => ({ ...l, items: l.items.map((i) => ({ ...i, italic: i.italic || undefined })) })) }));
const letters = (text: string) => text.replace(/\s+/g, '');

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

  it('keeps every chord and every word', () => {
    fc.assert(
      fc.property(chordProSong, (song) => {
        const items = itemsOf(parseChordProForDisplay(song));
        expect(items.flatMap((i) => (i.chords ? [i.chords] : []))).toEqual(bracketChords(song));
        const comments = [...song.matchAll(/\{c: ([^}]*)\}/g)].map((m) => m[1]);
        expect(items.flatMap((i) => (i.comment !== undefined ? [i.comment] : []))).toEqual(comments);
        const sung = withoutBrackets(song.replace(/\{c: [^}]*\}/g, ''));
        expect(letters(items.map((i) => i.lyrics ?? '').join(''))).toBe(letters(sung));
      }),
      PROPERTY_RUN,
    );
  });

  it('reads the same song again after it is written back (parse → serialise → parse)', () => {
    fc.assert(
      fc.property(chordProSong, (song) => {
        const parsed = parseChordProForDisplay(song);
        expect(normalised(parseChordProForDisplay(serialise(parsed)))).toEqual(normalised(parsed));
      }),
      PROPERTY_RUN,
    );
  });
});

describe('counterexamples the properties found (#695)', () => {
  it.each(['C7alt', 'Cma7', 'Cmi7', 'CΔ7', 'C^7'])('[%s] alone on its line is a chord', (chord) => {
    expect(itemsOf(parseChordProForDisplay(`[${chord}]`))).toEqual([{ chords: chord }]);
  });
});
