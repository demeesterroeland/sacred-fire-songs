
import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import {
    convertChordsOverLyricsToChordPro,
    hasChords,
    isBareChordLine,
    isChordLine,
    isChordOrAlternative,
    isChordToken,
    parseChordPro,
    splitAlternativeChords,
} from '@/lib/chordProParsing';

describe('ChordPro Parsing', () => {

    it('should parse "Down to the River" (chords over lyrics)', () => {
        const filePath = path.resolve(__dirname, '../../../fixtures/text/DownToTheRiver-chordsOverLyrics.txt');
        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = parseChordPro(content);

        expect(parsed.cleanContent).toContain('As I went [G]down in the river to pray');
        expect(parsed.cleanContent).toContain('[D]Studying about that [G]good old way');
        expect(parsed.cleanContent).toContain('[D]O sisters, [G]let\'s go down');
        expect(parsed.cleanContent).toContain('Page 1/3');
        expect(parsed.cleanContent).toContain('And [G]who shall wear the robe and crown');
    });

    it('should extract metadata from "Morning Sunrise" (.cho)', () => {
        const filePath = path.resolve(__dirname, '../../../fixtures/chordpro/morning_sunrise.cho');

        // Ensure file exists (setup)
        if (!fs.existsSync(filePath)) {
            const dummyContent = "{title: Morning Sunrise}\n{author: Shimshai}\n\n[Am]Morning sun...";
            fs.writeFileSync(filePath, dummyContent);
        }

        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = parseChordPro(content);

        expect(parsed.title).toBe('Morning Sunrise');
        expect(parsed.author).toBe('Shimshai'); // Updated to match actual test data
    });

    it('should parse "Donne Ricche" (Italian chords over lyrics)', () => {
        const filePath = path.resolve(__dirname, '../../../fixtures/text/DonneRiccheChordsOverLyrics.txt');
        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = parseChordPro(content);

        expect(parsed.cleanContent).toContain('[Gbmaj7]Mia nonna quando è morta');
        expect(parsed.cleanContent).toContain('[Db]Non mi ha lasciato niente');
        expect(parsed.cleanContent).toContain('[Gbmaj7]Comprami-');
    });

    it('should extract Key and Capo directives', () => {
        const keyCapoContent = `
{title: Test Key Capo}
{author: Tester}
{key: Em}
{capo: 3}
[Em]Testing [G]Key and Capo
`;
        const parsed = parseChordPro(keyCapoContent);

        expect(parsed.key).toBe('Em');
        expect(parsed.capo).toBe('3');
        expect(parsed.title).toBe('Test Key Capo');
        expect(parsed.cleanContent).not.toContain('{key:');
        expect(parsed.cleanContent).not.toContain('{capo:');
    });

});

// Story 6.2.16 / G4.2 (#519)
describe('alternative chords (A7/C7)', () => {
  it('splits a slash with a full chord on each side', () => {
    expect(splitAlternativeChords('A7/C7')).toEqual(['A7', 'C7']);
    expect(splitAlternativeChords('Am/Em')).toEqual(['Am', 'Em']);
    expect(splitAlternativeChords('C/G7')).toEqual(['C', 'G7']);
    expect(splitAlternativeChords('Asus4/D7')).toEqual(['Asus4', 'D7']);
  });
  it('does not split a bass note, a 6/9 chord or anything that is no chord', () => {
    for (const t of ['C/E', 'Am/C', 'D/F#', 'G/Bb', 'C6/9', 'A', 'Chorus/Coda', '/C7', 'A7/', 'A7//C7']) {
      expect(splitAlternativeChords(t), t).toBeNull();
    }
  });
  it('splits three or more alternatives; a bare note at the end is the bass of the last chord', () => {
    expect(splitAlternativeChords('A7/C7/E7')).toEqual(['A7', 'C7', 'E7']);
    expect(splitAlternativeChords('A7/C7/E')).toEqual(['A7', 'C7/E']);
    expect(splitAlternativeChords('A7/C/E7')).toEqual(['A7', 'C', 'E7']);
  });
  it('splits alternatives in the wider spellings (mi, ma, alt, Δ, ♭)', () => {
    expect(splitAlternativeChords('Cmi7/Fma7')).toEqual(['Cmi7', 'Fma7']);
    expect(splitAlternativeChords('B♭7alt/CΔ7')).toEqual(['B♭7alt', 'CΔ7']);
  });
  it('counts an alternative as a chord token and a chord line', () => {
    expect(isChordOrAlternative('A7/C7')).toBe(true);
    expect(isChordOrAlternative('C/E')).toBe(true);
    expect(isChordOrAlternative('Chorus')).toBe(false);
    expect(isChordLine('A7/C7  D')).toBe(true);
    expect(hasChords('[A7/C7]la')).toBe(true);
  });
  it('a chord line needs both halves of an alternative to be real chords (AM/FM alone is not a chord line)', () => {
    expect(isChordLine('AM/FM')).toBe(false);
    expect(isChordLine('Amaj/Fmaj  la la')).toBe(false);
    expect(isChordLine('A7/C7/E7  D')).toBe(true);
    expect(isChordLine('A7/C7/E  D')).toBe(true);
  });
});

// Chore 9.1.12 (#694): which lines of a pasted song are chords and which are sung.
describe('telling a chord line from a lyric line', () => {
  it('reads slash chords with a sharp or flat bass as chords', () => {
    expect(isChordToken('D/F#')).toBe(true);
    expect(isChordToken('G/Bb')).toBe(true);
    expect(isChordLine('D/F#  G/Bb')).toBe(true);
  });

  it('does not take capital words that end in a note letter for chords', () => {
    expect(isChordLine('MAHA DEVA')).toBe(false);
  });

  // "More than half of the tokens are chords", the same rule as the database's has_chords.
  it('keeps a lyric line that is only half chord names, such as "A ti", as lyrics', () => {
    expect(isChordLine('A ti')).toBe(false);
    expect(convertChordsOverLyricsToChordPro('A ti\nte canto')).toBe('A ti\nte canto');
  });

  it('does not count words that touch a parenthesis when it decides whether a line is chords', () => {
    expect(isChordLine('G (play twice)')).toBe(true);
  });

  it('needs every part of an alternative to be a plain chord', () => {
    expect(isChordLine('Am/FM')).toBe(false);
  });

  // #799: a bar line is neither a chord nor a word, as the words in parentheses.
  it('ignores "|": bars alone, or around a word or half the tokens, do not make a chord line', () => {
    for (const line of ['|', '| |', '| some |', '| C | soft |']) {
      expect(isChordLine(line), line).toBe(false);
      expect(isBareChordLine(line), line).toBe(false);
      expect(hasChords(`${line}\nwords`), line).toBe(false);
    }
    expect(isChordLine('| C | G |')).toBe(true);
    expect(isChordLine('| C | G | soft |')).toBe(true);
  });

  it('ignores the other signs of a bar chart: double and repeat bars, "%", "N.C." and beat slashes', () => {
    for (const line of ['|: C | G :|', '|| C | G ||', '||: C | G :||', '| C | % |', '| C | N.C. |', '| C | NC |', '| C / | G / |', '|: C']) {
      expect(isChordLine(line), line).toBe(true);
      expect(isBareChordLine(line), line).toBe(true);
      expect(hasChords(`${line}\nwords`), line).toBe(true);
    }
    for (const line of ['||', '|: :|', '| % |', '| N.C. |', '/ / /', ':', '|: soft :|', 'C |soft', 'C soft|']) {
      expect(isChordLine(line), line).toBe(false);
      expect(hasChords(`${line}\nwords`), line).toBe(false);
    }
  });

  it('never reads an indented directive as chords', () => {
    expect(isBareChordLine('  {c: Am G Am G}')).toBe(false);
  });
});

describe('merging chords written above the lyrics', () => {
  it('keeps the column of a chord that stands beyond the end of the words', () => {
    expect(convertChordsOverLyricsToChordPro('C      G\nHola')).toBe('[C]Hola   [G]');
  });

  it('keeps a stanza break that holds only spaces', () => {
    const lines = convertChordsOverLyricsToChordPro('Am  G\n   \nSing to the river').split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[1].trim()).toBe('');
    expect(lines[2]).toBe('Sing to the river');
  });
});

describe('song details in directives', () => {
  it.each([
    ['without a space after the colon', '{title:Agua}\n{artist:Danit}\n{key:Em}\n{capo:2}\n[Em]Agua viva\n'],
    ['padded with spaces', '{title:   Agua   }\n{artist:  Danit  }\n{key:  Em  }\n{capo:  2  }\n[Em]Agua viva\n'],
  ])('are read when written %s, and leave only the song behind', (_how, text) => {
    expect(parseChordPro(text)).toEqual({ title: 'Agua', author: 'Danit', key: 'Em', capo: '2', cleanContent: '[Em]Agua viva' });
  });
});
