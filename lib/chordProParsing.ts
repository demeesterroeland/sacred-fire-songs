export interface ParsedChordPro {
    title?: string;
    author?: string;
    key?: string;
    capo?: string;
    cleanContent: string;
}

/**
 * What counts as a chord: root A–G, optional #/b, then only chord-quality pieces
 * (m, maj, min, dim, aug, sus, add, M, +, −, °, ø, digits, #/b, brackets), then an optional /bass.
 * Section labels such as `Chorus`, `Coro` or `Coda` do not match, so they are never shifted, and a bracketed
 * label like `[Chorus]` does not make a version "have chords". The transposer, the Chords switch and the
 * database rule `public.fn_has_chords` (the newest migration that defines it; it derives
 * `compositions.has_chords`, #551) all use this one grammar; keep them in step
 * (testing/unit/tests/lib/songs/songFlagsParity.test.ts compares the SQL with this file).
 */
const CHORD_TOKEN = /^[A-G][#b]?(?:maj|min|dim|aug|sus|add|m|M|\+|-|°|ø|\d|#|b|\(|\))*(?:\/[A-G][#b]?)?$/;

export function isChordToken(token: string): boolean {
    return CHORD_TOKEN.test(token);
}

/**
 * The wider spelling a musician may write (review of #528): ♭/♯ next to b/#, and the quality words and signs of the
 * common chord charts: `maj`, `ma`, `min`, `mi`, `m`, `M`, `Δ`, `^`, `dim`, `aug`, `alt`, `sus`, `add`, `+`, `-`, `−`, `°`,
 * `ø`, digits, brackets, commas for `C7(b9,#11)` and a digit after a slash for `C6/9`. The transposer and the alternative
 * chords read this grammar. `isChordToken` stays narrower because the database rule `public.fn_has_chords` uses it.
 */
const NOTE = '[A-G][#b♯♭]?';
const QUALITY = '(?:maj|min|mi|ma|dim|aug|alt|sus|add|m|M|Δ|\\^|\\+|-|−|°|ø|\\d|[#b♯♭(),]|\\/\\d)*';
/** Root, quality, optional /bass. Groups: 1 root letter, 2 root accidental, 3 quality, 4 bass letter, 5 bass accidental. */
export const READABLE_CHORD = new RegExp(`^([A-G])([#b♯♭]?)(${QUALITY})(?:\\/([A-G])([#b♯♭]?))?$`);
/** A chord without any slash: root, then chord-quality pieces only. */
const PLAIN_CHORD = new RegExp(`^${NOTE}${QUALITY}$`);
/** No chord is longer than this. */
const MAX_CHORD_LENGTH = 32;
/** A lone note (A–G, optional #/b): after a slash it is a bass note. */
const BARE_NOTE = new RegExp(`^${NOTE}$`);

/** Chord the transposer can read itself: `isChordToken` plus the wider spellings above. */
export function isReadableChord(token: string): boolean {
    return token.length <= MAX_CHORD_LENGTH && READABLE_CHORD.test(token);
}

/**
 * Story 6.2.16 (#519): `A7/C7` is two alternative chords (play either), not a slash chord. A slash with a bare note
 * after it (`C/E`, `Am/C`, `D/F#`) is a bass note and stays one chord. Otherwise the token is split at every slash into
 * full chords (`A7/C7/E7` is three): a bare note as the last part is the bass of the chord before it (`A7/C7/E` is `A7`
 * and `C7/E`). Needs at least two chords, each a plain chord (a bare triad such as `C` counts: `C/G7`).
 * Returns the chords, or null.
 */
export function splitAlternativeChords(token: string): string[] | null {
    if (token.length > MAX_CHORD_LENGTH || !token.includes('/')) return null;
    const parts = token.split('/');
    if (parts.length < 2 || !parts.every((p) => PLAIN_CHORD.test(p))) return null;
    const last = parts[parts.length - 1];
    if (BARE_NOTE.test(last)) {
        parts.pop();
        parts[parts.length - 1] = `${parts[parts.length - 1]}/${last}`;
    }
    return parts.length >= 2 ? parts : null;
}

/**
 * `isChordToken` plus alternative chords. The transposer and `hasChords` (which also takes `BARE_LINE_CHORD` below) use
 * this one, and so does the database rule (`public.fn_split_alternative_chords`).
 */
export function isChordOrAlternative(token: string): boolean {
    return isChordToken(token) || splitAlternativeChords(token) !== null;
}

/** Simplified chord of a chords-above line, e.g. C, C#m7, G/B, Dsus4. */
const LINE_CHORD = /^[A-G][#b]?(?:m|min|maj|dim|aug|sus|add)?\d*(?:\/[A-G][#b]?)?$/;
/**
 * `LINE_CHORD` plus the ♭/♯ signs and `ma` before a digit (`Cma7`; not `Ama` or `Amma`, which are words). Still much narrower than `READABLE_CHORD` on purpose: on a line without brackets a
 * sung word must not pass for a chord.
 */
const BARE_LINE_CHORD = /^[A-G][#b♯♭]?(?:m|min|maj|ma(?=\d)|dim|aug|sus|add)?\d*(?:\/[A-G][#b♯♭]?)?$/;

/** The signs of a bar chart around its chords: bars (`|`, `||`, `|:`, `:|`), "repeat" `%`, "no chord" `N.C.`, a beat `/`. */
const BAR_SIGN = /^(?:[|:]*\|[|:]*|%|N\.?C\.?|\/)$/;

/**
 * More than half of the tokens of the line are chords of `chordPattern`. Words in parentheses and bar signs are not
 * counted at all (#799): `| C | G |` and `|: C | % :|` are chord lines, a lone `|` or `| some |` is not.
 */
function isLineOfChords(line: string, chordPattern: RegExp): boolean {
    const trimmed = line.trim();
    if (trimmed.length === 0) return false;

    // Split by whitespace
    const tokens = trimmed.split(/\s+/);

    // Filter out tokens that are effectively comments (in parentheses) and bar signs
    // e.g. "| G | (intro)" -> "G" is the only relevant token
    const relevantTokens = tokens.filter(t => !t.startsWith('(') && !t.endsWith(')') && !BAR_SIGN.test(t));

    if (relevantTokens.length === 0) return false;

    // If more than 50% of *relevant* tokens look like chords, treat as chord line
    // An alternative (A7/C7) counts when every part is a real chord of the narrow pattern: AM/FM alone is not a chord line.
    const isAlternative = (t: string) => splitAlternativeChords(t)?.every(p => chordPattern.test(p)) ?? false;
    const validChords = relevantTokens.filter(t => chordPattern.test(t) || isAlternative(t)).length;

    return validChords > relevantTokens.length * 0.5;
}

// Heuristic to check if a line is a "Chords" line
// It should mostly contain chord characters and spaces.
export function isChordLine(line: string): boolean {
    return isLineOfChords(line, LINE_CHORD);
}

/**
 * Checks if the text contains any chords (either via [] brackets or heuristic)
 */
export function hasChords(text: string): boolean {
    if (!text) return false;

    // 1. Check for ChordPro style brackets [Am]: the bracket must hold a chord, not a word that starts with A-G
    for (const m of text.matchAll(/\[([^\][]*)\]/g)) {
        if (isChordOrAlternative(m[1]) || BARE_LINE_CHORD.test(m[1])) return true;
    }

    // 2. Check for Chords-over-Lyrics heuristic
    const lines = text.split('\n');
    // The wider rule, so that whatever the conversion turns into brackets counts before and after it. The database
    // rule (`public.fn_has_chords`, migration 20261207050000_song_flags_rule_bars.sql) says the same.
    return lines.some(line => isLineOfChords(line, BARE_LINE_CHORD));
}

/** A directive, or a line with a `[chord]` in it: it is ChordPro already. */
function isChordProLine(line: string): boolean {
    if (line.trim().startsWith('{')) return true;
    return [...line.matchAll(/\[([^\][]*)\]/g)].some((m) => isChordOrAlternative(m[1]) || isReadableChord(m[1]));
}

/**
 * A line of chords written above the lyrics. A ChordPro line never is one, whatever its words are ("A E" in a mantra).
 * It reads the same spellings as `hasChords`, more than the plain `isChordLine`.
 */
export function isBareChordLine(line: string): boolean {
    return !isChordProLine(line) && isLineOfChords(line, BARE_LINE_CHORD);
}

export function convertChordsOverLyricsToChordPro(text: string): string {
    const lines = text.split('\n');
    const outputLines: string[] = [];

    for (let i = 0; i < lines.length; i++) {
        const currentLine = lines[i];
        const nextLine = lines[i + 1];

        // Check if current line is chords and next line exists and is NOT chords (lyrics)
        // Also ensure next line isn't metadata (starts with {)
        // Chords are only merged into a lyric line: a line that is ChordPro already keeps its own brackets.
        if (isBareChordLine(currentLine) && nextLine !== undefined && !isBareChordLine(nextLine) && !isChordProLine(nextLine)) {
            // Merge strategy
            const mergedLine = "";
            const lyricIndex = 0;
            const lastChordIndex = 0;

            // Identify chord positions in the current line
            // We need to preserve absolute positions relative to the start of the string to map to lyrics
            // Note: Tabs vs Spaces is tricky. Assuming Spaces for alignment.

            const chordMatches = [...currentLine.matchAll(/[^\s]+/g)];

            // If no chords found (weird if isChordLine true), just push current
            if (chordMatches.length === 0) {
                outputLines.push(currentLine);
                continue;
            }

            // Construct the merged line
            // We go through the lyrics char by char, or rather, insert chords at specific indices.
            // Easier: Reconstruct string by slicing lyrics.

            const currentLyricIdx = 0;
            const processedLyrics = nextLine;
            const offset = 0; // Tracks insertions into lyrics

            // Optimization: Map chords to their indices
            // We need to handle the case where lyrics are shorter than chord line (chords extend beyond text)
            // or lyrics start later.

            let buffer = "";
            let lastIdx = 0;

            for (const match of chordMatches) {
                const chord = match[0];
                const chordStart = match.index!;

                // If the lyric line is shorter than the chord position, we treat the rest as just chords appended?
                // Or we pad with spaces?
                // Standard behavior: Just append [Chord] if out of bounds.

                // Append lyrics up to this chord
                // If chordStart is beyond current lyric length, we pad spaces?
                // Actually, simpler approach: insert [Chord] at index `chordStart` in `nextLine`.

                // We need to handle multiple insertions shifting the string.
                // Let's build from left to right.

                if (chordStart >= lastIdx) {
                    if (chordStart < nextLine.length) {
                        buffer += nextLine.substring(lastIdx, chordStart);
                        lastIdx = chordStart;
                    } else {
                        // Chord is beyond lyrics
                        buffer += nextLine.substring(lastIdx);
                        // Pad spaces if needed
                        buffer += " ".repeat(chordStart - nextLine.length);
                        lastIdx = chordStart;
                        // Actually if we passed length, substring(lastIdx) returns empty if lastIdx >= length
                        // Wait, nextLine.substring(length) is empty.
                        // So if lastIdx was at length, we add nothing.
                    }
                }

                buffer += `[${chord}]`;
            }

            // Append remaining lyrics
            if (lastIdx < nextLine.length) {
                buffer += nextLine.substring(lastIdx);
            }

            outputLines.push(buffer);
            // The lyric line is consumed; a blank line is a stanza break and stays.
            if (nextLine.trim() !== '') i++;
        } else {
            outputLines.push(currentLine);
        }
    }

    return outputLines.join('\n');
}

export function parseChordPro(text: string): ParsedChordPro {
    let title: string | undefined;
    let author: string | undefined;
    let key: string | undefined;
    let capo: string | undefined;

    // 0. Pre-process: Detect and convert "Chords over Lyrics" if present
    // This allows us to handle mixed formats or pure "OnSong" style
    const convertedText = convertChordsOverLyricsToChordPro(text);

    // 1. Extract Title
    const titleRegex = /{(?:title|t):\s*(.*?)}/i;
    const titleMatch = convertedText.match(titleRegex);
    if (titleMatch) {
        title = titleMatch[1].trim();
    }

    // 2. Extract Author
    const authorRegex = /{(?:author|a|artist):\s*(.*?)}/i;
    const authorMatch = convertedText.match(authorRegex);
    if (authorMatch) {
        author = authorMatch[1].trim();
    }

    // 3. Extract Key
    const keyRegex = /{(?:key|k):\s*(.*?)}/i;
    const keyMatch = convertedText.match(keyRegex);
    if (keyMatch) {
        key = keyMatch[1].trim();
    }

    // 4. Extract Capo — only match {capo:}, NOT {c:} ({c:} is a comment directive)
    const capoRegex = /{(?:capo):\s*(.*?)}/i;
    const capoMatch = convertedText.match(capoRegex);
    if (capoMatch) {
        capo = capoMatch[1].trim();
    }

    // 5. Set Content (Stripped of metadata tags, but preserve {c:} and {ci:} comment directives)
    // NOTE: {c:} is a comment directive, NOT capo shorthand — do not strip it
    const metadataRegex = /{(?:title|t|author|a|artist|key|k|capo):\s*.*?}\s*/gi;
    const cleanContent = convertedText.replace(metadataRegex, '').trim();

    return { title, author, key, capo, cleanContent };
}
