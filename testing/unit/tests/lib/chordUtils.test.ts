import { describe, it, expect } from 'vitest';
import { parseChordProForDisplay } from '@/lib/chordUtils';

describe('parseChordPro', () => {
    it('parses a basic ChordPro string', () => {
        const chordPro = "{title: Test Song}\n[Am]Hello [G]World";
        const sections = parseChordProForDisplay(chordPro);

        // Should produce one section containing one line
        expect(sections.length).toBe(1);
        expect(sections[0].lines.length).toBe(1);

        const contentLine = sections[0].lines[0];
        expect(contentLine.items[0].chords).toBe('Am');
        expect(contentLine.items[0].lyrics).toBe('Hello ');
        expect(contentLine.items[1].chords).toBe('G');
        expect(contentLine.items[1].lyrics).toBe('World');
    });
});

// A bracketed section label alone on its line is text for the reader, not a chord (validation 1 review, M6).
describe('section labels in brackets', () => {
  const lineItems = (content: string) => parseChordProForDisplay(content).flatMap((s) => s.lines.map((l) => l.items));

  it('turns a label alone on its line into a comment, so it shows with chords on and off', () => {
    expect(lineItems('[Chorus]\nSing the morning')[0]).toEqual([{ comment: 'Chorus' }]);
  });

  it('keeps several labels on one line', () => {
    expect(lineItems('[Bridge] [Coda]')[0].map((i) => i.comment)).toEqual(['Bridge', 'Coda']);
  });

  it('leaves a chord alone on its line, and a chord line with one unknown token, as chords', () => {
    expect(lineItems('[Am]')[0][0]).toMatchObject({ chords: 'Am' });
    expect(lineItems('[Am] [N.C.]')[0].some((i) => i.chords === 'Am')).toBe(true);
    expect(lineItems('[Am] [N.C.]')[0].every((i) => i.comment === undefined)).toBe(true);
  });

  it('leaves a bracket in front of lyrics as it was', () => {
    expect(lineItems('[Chorus]Sing')[0][0]).toMatchObject({ chords: 'Chorus', lyrics: 'Sing' });
  });
});

// Review round: a label-only line must not swallow a real chord. `isChordToken` (shared with the transposer and a
// deployed SQL helper) is narrower than what musicians write, so the display rule has its own wider "looks like a chord".
describe('a chord alone on its line stays a chord', () => {
  const lineItems = (content: string) => parseChordProForDisplay(content).flatMap((s) => s.lines.map((l) => l.items));

  it.each(['B♭', 'C6/9', 'F♯m7', 'Cmaj7#11', 'G/B', 'Dsus4', 'A7(b9)', 'E♭/G', 'Bb', 'Am'])('[%s] alone is in the chord row', (chord) => {
    const items = lineItems(`[${chord}]`)[0];
    expect(items[0]).toMatchObject({ chords: chord });
    expect(items.every((i) => i.comment === undefined)).toBe(true);
  });

  it.each(['am', 'Hm', 'Re', 'Do', 'Chorus', 'Coda', 'Bridge', 'Intro', 'N.C.'])('[%s] alone is comment text', (word) => {
    const items = lineItems(`[${word}]`)[0];
    expect(items.map((i) => i.comment)).toEqual([word]);
    expect(items.every((i) => !i.chords)).toBe(true);
  });

  it('a line of only chords and a label-like word stays chords', () => {
    expect(lineItems('[B♭] [Chorus]')[0].every((i) => i.comment === undefined)).toBe(true);
  });
});


// Story 6.2.16 (#519): a chords-over-lyrics line with an alternative chord is now read as chords.
describe('alternative chords on a chord line above the lyrics', () => {
    it('shows A7/C7 as one chord over its syllable, not as lyric text', () => {
        const sections = parseChordProForDisplay('A7/C7   D\nla la la');
        const items = sections.flatMap((s) => s.lines).flatMap((l) => l.items);
        expect(items.map((i) => i.chords).filter(Boolean)).toEqual(['A7/C7', 'D']);
        expect(items.map((i) => i.lyrics ?? '').join('')).not.toContain('A7/C7');
    });
    it('shows a bracketed A7/C7 as written', () => {
        const items = parseChordProForDisplay('[A7/C7]la la').flatMap((s) => s.lines).flatMap((l) => l.items);
        expect(items[0].chords).toBe('A7/C7');
    });
});

// Chore 9.1.12 (#694): the stanzas the reader draws (lib/songs/stanzas.ts: lines up to a blank line, or a
// verse / chorus / bridge section).
describe('verse, chorus and bridge sections', () => {
    const stanzas = (content: string) =>
        parseChordProForDisplay(content).map((s) => ({
            type: s.type,
            text: s.lines.map((l) => l.items.map((i) => i.lyrics ?? '').join('')),
        }));

    it.each([
        ['verse', 'start_of_verse', 'end_of_verse'],
        ['chorus', 'start_of_chorus', 'end_of_chorus'],
        ['bridge', 'start_of_bridge', 'end_of_bridge'],
        ['verse', 'sov', 'eov'],
        ['chorus', 'soc', 'eoc'],
        ['bridge', 'sob', 'eob'],
    ])('marks a %s between {%s} and {%s}, and not the lines after it', (type, start, end) => {
        expect(stanzas(`{${start}}\nSing one\n{${end}}\nAfter it`)).toEqual([
            { type, text: ['Sing one'] },
            { type: 'none', text: ['After it'] },
        ]);
    });

    it('keeps the lines before a section as their own stanza, without a blank line between', () => {
        expect(stanzas('Opening words\n{soc}\nSing one\n{eoc}')).toEqual([
            { type: 'none', text: ['Opening words'] },
            { type: 'chorus', text: ['Sing one'] },
        ]);
    });

    it('closes a section that is still open when the next one starts', () => {
        expect(stanzas('{sov}\nFirst words\n{soc}\nSing one\n{eoc}')).toEqual([
            { type: 'verse', text: ['First words'] },
            { type: 'chorus', text: ['Sing one'] },
        ]);
    });

    it('still shows a section that is never closed', () => {
        expect(stanzas('{soc}\nSing one')).toEqual([{ type: 'chorus', text: ['Sing one'] }]);
    });

    it('ignores an end without a start', () => {
        expect(stanzas('Sing one\n{end_of_chorus}\nSing two')).toEqual([
            { type: 'none', text: ['Sing one', 'Sing two'] },
        ]);
    });

    // Whether the lines after the blank line still belong to the section is left open on purpose.
    it('loses no line at a blank line inside a section', () => {
        const out = stanzas('{sov}\nFirst words\n\nMore words\n{eov}');
        expect(out.flatMap((s) => s.text).filter((text) => text.trim())).toEqual(['First words', 'More words']);
        expect(out[0].type).toBe('verse');
    });

    it('shows the name written on a section', () => {
        expect(parseChordProForDisplay('{start_of_bridge: Puente}\nSing one')[0].label).toBe('Puente');
    });

    it('leaves a verse or bridge without a name unlabelled', () => {
        expect(parseChordProForDisplay('{sov}\nSing one')[0].label).toBeFalsy();
        expect(parseChordProForDisplay('{sob}\nSing one')[0].label).toBeFalsy();
    });
});

describe('comment directives', () => {
    it.each([
        ['c', false],
        ['comment', false],
        ['ci', true],
        ['comment_italic', true],
    ])('shows {%s:} as a comment (italic: %s)', (name, italic) => {
        const [section] = parseChordProForDisplay(`{${name}: softly}`);
        expect(section.lines[0].items).toEqual([{ comment: 'softly', italic }]);
    });

    it('does not lose a comment written next to a bracketed word', () => {
        const items = parseChordProForDisplay('{c: softly} [Chorus]')[0].lines[0].items;
        expect(items.map((i) => i.comment)).toContain('softly');
    });
});

describe('words and chords on a line', () => {
    it('keeps the chord over the first word and every word with its own spacing', () => {
        const [section] = parseChordProForDisplay('[Am]Hello  big world');
        expect(section.lines[0].items).toEqual([
            { chords: 'Am', lyrics: 'Hello  ' },
            { lyrics: 'big ' },
            { lyrics: 'world' },
        ]);
    });

    it('shows an indented section label as text', () => {
        expect(parseChordProForDisplay('   [Chorus]')[0].lines[0].items).toEqual([{ comment: 'Chorus' }]);
    });
});

describe('chord tokens alone on a line', () => {
  it('a long bracketed token is handled in bounded time', () => {
    const start = performance.now();
    parseChordProForDisplay(`[C${'/b'.repeat(26)}X]\n`);
    expect(performance.now() - start).toBeLessThan(200);
  });

  it.each(['C6/9', 'Bb/D', 'F♯m7/C♯', 'C/b', 'Am7'])('%s alone on a line stays a chord', (chord) => {
    const items = parseChordProForDisplay(`[${chord}]\n`).flatMap((s) => s.lines).flatMap((l) => l.items);
    expect(items.some((i) => i.chords === chord)).toBe(true);
  });

  it('a very long bracket is a label, not a chord', () => {
    const label = `C${'m'.repeat(40)}`;
    const items = parseChordProForDisplay(`[${label}]\n`).flatMap((s) => s.lines).flatMap((l) => l.items);
    expect(items.some((i) => i.comment === label)).toBe(true);
  });
});
