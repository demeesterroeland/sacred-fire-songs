
import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { hasChords, isChordLine, isChordOrAlternative, parseChordPro, splitAlternativeChords } from '@/lib/chordProParsing';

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
