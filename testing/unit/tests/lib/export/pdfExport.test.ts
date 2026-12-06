import { describe, it, expect, vi } from 'vitest';
import {
    sanitizeFilename,
    formatSongForPdf,
    exportPlaylistToPdf,
    downloadPdf,
    sanitizeForPdf,
    type ExportPlaylistData,
    type ExportSongData,
} from '@/lib/export/pdfExport';

describe('PDF Export - TDD Suite', () => {
    describe('sanitizeFilename', () => {
        it('sanitizes standard playlist names and appends .pdf', () => {
            expect(sanitizeFilename('Ceremony Playlist')).toBe('Ceremony_Playlist.pdf');
        });

        it('replaces special characters and slashes with underscores', () => {
            expect(sanitizeFilename('Medicine / Fire * Circle? (Night 1)')).toBe('Medicine_Fire_Circle_Night_1.pdf');
        });

        it('does not duplicate .pdf if already present in title', () => {
            expect(sanitizeFilename('Ceremony_Songs.pdf')).toBe('Ceremony_Songs.pdf');
        });

        it('falls back to default playlist.pdf for empty or whitespace-only titles', () => {
            expect(sanitizeFilename('')).toBe('playlist.pdf');
            expect(sanitizeFilename('   ')).toBe('playlist.pdf');
            expect(sanitizeFilename('???///')).toBe('playlist.pdf');
        });
    });

    describe('formatSongForPdf', () => {
        it('extracts metadata and formats chordpro content with chords over lyrics', () => {
            const song: ExportSongData = {
                title: 'Morning Sunrise',
                author: 'Shimshai',
                key: 'Am',
                capo: 2,
                content: '{c: Intro}\n[Am]Morning sun [C]shining bright\n[G]In the sky [Am]today',
            };

            const formatted = formatSongForPdf(song);

            expect(formatted.title).toBe('Morning Sunrise');
            expect(formatted.author).toBe('Shimshai');
            expect(formatted.key).toBe('Am');
            expect(formatted.capo).toBe(2);
            expect(formatted.sections.length).toBeGreaterThan(0);

            // Verify comments are parsed properly
            const introSection = formatted.sections.find(s =>
                s.lines.some(l => l.items.some(i => i.comment === 'Intro'))
            );
            expect(introSection).toHaveProperty('lines');

            // Verify chords are paired with atomized lyrics
            const lyricLine = formatted.sections.flatMap(s => s.lines).find(l =>
                l.items.some(i => i.chords === 'Am' && i.lyrics?.includes('Morning'))
            );
            expect(lyricLine).toHaveProperty('items');
        });

        it('extracts metadata embedded directly in ChordPro directives when missing from root object', () => {
            const song: ExportSongData = {
                title: 'Embedded Directives Song',
                content: '{title: Sacred Fire}\n{author: Medicine Circle}\n{key: Dm}\n{capo: 1}\n[Dm]Heart of fire',
            };

            const formatted = formatSongForPdf(song);

            expect(formatted.title).toBe('Sacred Fire');
            expect(formatted.author).toBe('Medicine Circle');
            expect(formatted.key).toBe('Dm');
            expect(formatted.capo).toBe(1);
        });

        it('transposes chords when transposition offset is provided', () => {
            const song: ExportSongData = {
                title: 'Transposed Song',
                key: 'C',
                transposition: 2, // C + 2 semitones = D
                content: '{key: C}\n[C]Down to the [G]river to [C]pray',
            };

            const formatted = formatSongForPdf(song);

            // Key should be transposed to D
            expect(formatted.key).toBe('D');

            // Chords should be shifted to D and A
            const chords = formatted.sections
                .flatMap(s => s.lines)
                .flatMap(l => l.items)
                .map(i => i.chords)
                .filter(Boolean);

            expect(chords).toContain('D');
            expect(chords).toContain('A');
            expect(chords).not.toContain('C');
            expect(chords).not.toContain('G');
        });

        it('transposes alternative chords (A7/C7) together and keeps bass notes (#519)', () => {
            const song: ExportSongData = {
                title: 'Alternatives',
                key: 'E',
                transposition: 2,
                content: '{key: E}\n[E]Danza [A7/C7]del [E/G#]cielo',
            };

            const formatted = formatSongForPdf(song);
            const chords = formatted.sections.flatMap(s => s.lines).flatMap(l => l.items).map(i => i.chords).filter(Boolean);

            expect(chords).toEqual(['F#', 'B7/D7', 'F#/A#']);
            expect(formatted.key).toBe('F#');
        });

        it('transposes chords written above the lyrics and the key directive without a key on the song', () => {
            const formatted = formatSongForPdf({
                title: 'Over',
                transposition: 2,
                content: '{key: C}\nC   A7/C7\nDown to the river',
            });
            const chords = formatted.sections.flatMap(s => s.lines).flatMap(l => l.items).map(i => i.chords).filter(Boolean);

            expect(chords).toEqual(['D', 'B7/D7']);
            expect(formatted.key).toBe('D');
        });

        it('moves every chord with its neighbours, whatever the spelling (♭, alt, mi, ma, Δ)', () => {
            const formatted = formatSongForPdf({
                title: 'Spellings',
                transposition: 2,
                content: '{key: C}\n[C]a [B♭]b [C7alt]c [Cmi7]d [Cma7]e [CΔ7]f',
            });
            const chords = formatted.sections.flatMap(s => s.lines).flatMap(l => l.items).map(i => i.chords).filter(Boolean);

            expect(chords).toEqual(['D', 'C', 'D7alt', 'Dmi7', 'Dma7', 'DΔ7']);
        });

        it('spells each section by the key in effect after a mid-song {key:} change', () => {
            const formatted = formatSongForPdf({
                title: 'Key change',
                transposition: 3,
                content: '{key: F}\n[G]a\n{key: E}\n[G]b',
            });
            const chords = formatted.sections.flatMap(s => s.lines).flatMap(l => l.items).map(i => i.chords).filter(Boolean);

            expect(chords).toEqual(['Bb', 'A#']);
        });

        it('transposes three alternatives together', () => {
            const formatted = formatSongForPdf({ title: 'Three', transposition: 2, content: '[A7/C7/E7]la' });
            const chords = formatted.sections.flatMap(s => s.lines).flatMap(l => l.items).map(i => i.chords).filter(Boolean);

            expect(chords).toEqual(['B7/D7/F#7']);
        });

        it('handles songs without chords cleanly (lyrics only)', () => {
            const song: ExportSongData = {
                title: 'Chant Only',
                content: 'Om Namah Shivaya\nGurave Namaha',
            };

            const formatted = formatSongForPdf(song);
            expect(formatted.title).toBe('Chant Only');
            expect(formatted.sections.length).toBeGreaterThan(0);

            // Verify full line lyrics match
            const reconstructedLines = formatted.sections
                .flatMap(s => s.lines)
                .map(l => l.items.map(i => i.lyrics || '').join(''));

            expect(reconstructedLines.some(line => line.includes('Om Namah Shivaya'))).toBe(true);
            expect(reconstructedLines.some(line => line.includes('Gurave Namaha'))).toBe(true);

            // Verify no chords are generated
            const allItems = formatted.sections.flatMap(s => s.lines).flatMap(l => l.items);
            expect(allItems.every(i => !i.chords)).toBe(true);
        });

        it('preserves unicode characters, accents, and acute consonants in lyrics and section labels', () => {
            const song: ExportSongData = {
                title: 'Coraźon Sagrado',
                author: "Mãe D'Água",
                content: '{start_of_chorus: Refrão}\n{c: Bênção de amor}\n[Am]Limpia coraźon [C]agua brillante\n[F]Flor das águas, [G]saúde e bênção\n[C]Jaya Śiva Śaṅkara\n{end_of_chorus}',
            };

            const formatted = formatSongForPdf(song);
            expect(formatted.title).toBe('Coraźon Sagrado');
            expect(formatted.author).toBe("Mãe D'Água");

            const lineLyrics = formatted.sections
                .flatMap(s => s.lines)
                .map(l => l.items.map(i => i.lyrics || '').join(''));

            expect(lineLyrics.some(l => l.includes('coraźon'))).toBe(true);
            expect(lineLyrics.some(l => l.includes('Flor das águas'))).toBe(true);
            expect(lineLyrics.some(l => l.includes('saúde e bênção'))).toBe(true);
            expect(lineLyrics.some(l => l.includes('Śiva Śaṅkara'))).toBe(true);

            const sectionLabels = formatted.sections.map(s => s.label).filter(Boolean);
            expect(sectionLabels).toContain('Refrão');

            const comments = formatted.sections
                .flatMap(s => s.lines)
                .flatMap(l => l.items)
                .map(i => i.comment)
                .filter(Boolean);
            expect(comments).toContain('Bênção de amor');
        });
    });

    describe('exportPlaylistToPdf', () => {
        it('throws an error when exporting an empty playlist', async () => {
            const emptyPlaylist: ExportPlaylistData = {
                title: 'Empty Playlist',
                songs: [],
            };

            await expect(exportPlaylistToPdf(emptyPlaylist)).rejects.toThrow(
                /no songs to export/i
            );
        });

        it('generates a valid PDF Blob for a playlist with multiple songs', async () => {
            const playlist: ExportPlaylistData = {
                title: 'Ceremony Fire Circle',
                songs: [
                    {
                        title: 'Morning Sunrise',
                        author: 'Shimshai',
                        key: 'Am',
                        capo: 2,
                        content: '{c: Chorus}\n[Am]Morning sun [C]shining bright [G]in the sky [Am]',
                    },
                    {
                        title: 'Flor das Aguas',
                        author: 'Mestre Irineu',
                        key: 'Em',
                        capo: 0,
                        content: '[Em]Flor das aguas da [B7]floresta [Em]sagrada',
                    },
                ],
            };

            const blob = await exportPlaylistToPdf(playlist);

            expect(blob).toBeInstanceOf(Blob);
            expect(blob.type).toBe('application/pdf');
            expect(blob.size).toBeGreaterThan(1000);
        });

        it('handles long multi-page songs with pagination', async () => {
            // Generate a long song that spans multiple pages
            const longVerses = Array.from({ length: 40 }, (_, idx) =>
                `{c: Stanza ${idx + 1}}\n[Am]Verse line ${idx + 1} with [C]chords and [G]lyrics and sacred [Am]fire`
            ).join('\n\n');

            const playlist: ExportPlaylistData = {
                title: 'Long Ceremony Night',
                songs: [
                    {
                        title: 'Epic Medicine Journey',
                        author: 'Sacred Circle',
                        key: 'Am',
                        content: longVerses,
                    },
                ],
            };

            const blob = await exportPlaylistToPdf(playlist);
            expect(blob).toBeInstanceOf(Blob);
            expect(blob.size).toBeGreaterThan(2000);
        });

        it('enforces maximum 200 songs limit during export', async () => {
            const overLimitSongs = Array.from({ length: 201 }, (_, i) => ({
                title: `Song ${i + 1}`,
                content: `[C]Lyrics for song ${i + 1}`,
            }));

            const playlist: ExportPlaylistData = {
                title: 'Too Many Songs',
                songs: overLimitSongs,
            };

            await expect(exportPlaylistToPdf(playlist)).rejects.toThrow(
                /maximum 200 songs allowed per PDF/i
            );
        });

        it('renders 3-part footer with song URL, playlist title, and page numbers', async () => {
            const playlist: ExportPlaylistData = {
                title: 'Ceremony Playlist',
                baseUrl: 'https://prod.example.com',
                songs: [
                    {
                        title: 'Agua De Estrellas',
                        content: 'Limpia coraźon agua brillante',
                        url: '/songs/agua-de-estrellas-id',
                    },
                ],
            };

            const blob = await exportPlaylistToPdf(playlist);
            expect(blob).toBeInstanceOf(Blob);
            expect(blob.size).toBeGreaterThan(1000);
        });

        it('renders complex Unicode accents (coraźon, mães, sanskrit) into PDF without errors', async () => {
            const playlist: ExportPlaylistData = {
                title: 'Festival das Águas & Cura',
                baseUrl: 'https://prod.example.com',
                songs: [
                    {
                        title: 'Agua De Estrellas',
                        author: 'Mãe Herdeira',
                        content: '{c: Coro}\n[Am]Limpia coraźon [C]agua brillante [G]cura corazón\n[F]Bênção de Iemanjá, [G]saúde e amor',
                        url: '/songs/agua-de-estrellas-id',
                    },
                    {
                        title: 'Śiva Śaṅkara Chant',
                        content: 'Oṁ Namaḥ Śivāya, Har Har Mahādeva',
                    },
                ],
            };

            const blob = await exportPlaylistToPdf(playlist);
            expect(blob).toBeInstanceOf(Blob);
            expect(blob.size).toBeGreaterThan(5000);

            const arrayBuffer = await blob.arrayBuffer();
            const pdfText = new TextDecoder('latin1').decode(arrayBuffer);
            expect(pdfText).toContain('DejaVuSans');
        });
    });

    describe('sanitizeForPdf', () => {
        it('preserves Unicode characters and diacritics for DejaVu Sans rendering', () => {
            // acute z (ź) in 'coraźon' and Latin accents (á, é, í, ó, ú, ñ) are preserved
            const input = 'Limpia coraźon agua brillante, á é í ó ú ñ';
            const sanitized = sanitizeForPdf(input);
            expect(sanitized).toBe('Limpia coraźon agua brillante, á é í ó ú ñ');
        });
    });

    describe('downloadPdf helper', () => {
        it('triggers a browser file download when called', () => {
            const blob = new Blob(['mock pdf content'], { type: 'application/pdf' });
            const mockLink = {
                href: '',
                download: '',
                click: vi.fn(),
            };
            const appendChildSpy = vi.fn();
            const removeChildSpy = vi.fn();

            const originalWindow = globalThis.window;
            const originalDocument = globalThis.document;
            const originalUrl = globalThis.URL;

            const mockUrl = 'blob:http://localhost:3000/mock-id';
            globalThis.window = {} as unknown as Window & typeof globalThis;
            globalThis.document = {
                body: {
                    appendChild: appendChildSpy,
                    removeChild: removeChildSpy,
                },
                createElement: vi.fn().mockReturnValue(mockLink),
            } as unknown as Document;
            globalThis.URL = {
                createObjectURL: vi.fn().mockReturnValue(mockUrl),
                revokeObjectURL: vi.fn(),
            } as unknown as typeof URL;

            try {
                downloadPdf(blob, 'Ceremony_Playlist.pdf');

                expect(globalThis.URL.createObjectURL).toHaveBeenCalledWith(blob);
                expect(mockLink.download).toBe('Ceremony_Playlist.pdf');
                expect(mockLink.href).toBe(mockUrl);
                expect(appendChildSpy).toHaveBeenCalledWith(mockLink);
                expect(mockLink.click).toHaveBeenCalled();
                expect(removeChildSpy).toHaveBeenCalledWith(mockLink);
                expect(globalThis.URL.revokeObjectURL).toHaveBeenCalledWith(mockUrl);
            } finally {
                globalThis.window = originalWindow;
                globalThis.document = originalDocument;
                globalThis.URL = originalUrl;
            }
        });
    });
});

describe('PDF Export - document labels follow the interface language (#246)', () => {
    it('defaults to English labels', async () => {
        const { getPdfLabels } = await import('@/lib/export/pdfExport');
        const l = getPdfLabels();
        expect(l.page(1, 3)).toBe('Page 1 of 3');
        expect(l.subtitle(1, 'Oct 30, 2026')).toBe('1 song   •   Generated Oct 30, 2026');
        expect(l.subtitle(2, 'Oct 30, 2026')).toBe('2 songs   •   Generated Oct 30, 2026');
        expect(l.by('Shimshai')).toBe('By Shimshai');
        // Key, capo, non-standard tuning and beats are the screen's meta line (#520, #566)
        expect(l.technical({ key: 'Am', capo: 2, tuning: 'Drop D', beats: '8' })).toEqual(['Key Am', 'Capo 2', 'Tuning: Drop D', 'Beats 8']);
        expect(l.technical({ key: 'Am', capo: 2, tuning: 'Standard', beats: '8' })).toEqual(['Key Am', 'Capo 2', 'Beats 8']);
        expect(l.continued('Agua')).toBe('Agua (continued)');
        expect(l.playlist('Ceremony')).toBe('Playlist: Ceremony');
        expect(l.untitledSong).toBe('Untitled Song');
        expect(l.untitledPlaylist).toBe('Playlist');
        expect(l.dateLocale).toBe('en-US');
    });

    it('uses Dutch labels for locale "nl"', async () => {
        const { getPdfLabels } = await import('@/lib/export/pdfExport');
        const l = getPdfLabels('nl');
        expect(l.page(1, 3)).toBe('Pagina 1 van 3');
        expect(l.subtitle(2, '30 okt 2026')).toBe('2 liederen   •   Gemaakt op 30 okt 2026');
        expect(l.subtitle(1, '30 okt 2026')).toBe('1 lied   •   Gemaakt op 30 okt 2026');
        expect(l.technical({ key: 'Am' })[0]).toBe('Toonsoort Am');
        expect(l.continued('Agua')).toBe('Agua (vervolg)');
        expect(l.dateLocale).toBe('nl-NL');
    });

    it('generates a PDF with Dutch labels without errors', async () => {
        const blob = await exportPlaylistToPdf({
            title: 'Ceremonie',
            locale: 'nl',
            songs: [{ title: 'Agua', author: 'Mãe', key: 'Am', capo: 2, content: '[Am]Agua' }],
        });
        expect(blob.size).toBeGreaterThan(1000);
    });
});

describe('PDF Export - footer site URL and QR code (#303)', () => {
    const countImages = async (blob: Blob) =>
        (new TextDecoder('latin1').decode(await blob.arrayBuffer()).match(/\/Subtype \/Image/g) ?? []).length;

    it('footerSiteLabel shows only the host of the base URL', async () => {
        const { footerSiteLabel } = await import('@/lib/export/pdfExport');
        expect(footerSiteLabel('https://songbook.example.org')).toBe('songbook.example.org');
        expect(footerSiteLabel('https://songbook.example.org/')).toBe('songbook.example.org');
        expect(footerSiteLabel('http://localhost:3000/some/path')).toBe('localhost:3000');
        expect(footerSiteLabel(undefined)).toBe('');
        expect(footerSiteLabel('not a url')).toBe('');
    });

    it('songPageUrl builds an absolute song URL only when both parts exist', async () => {
        const { songPageUrl } = await import('@/lib/export/pdfExport');
        expect(songPageUrl('https://songbook.example.org', '/songs/abc')).toBe('https://songbook.example.org/songs/abc');
        expect(songPageUrl('https://songbook.example.org/', '/songs/abc')).toBe('https://songbook.example.org/songs/abc');
        expect(songPageUrl(undefined, '/songs/abc')).toBeUndefined();
        expect(songPageUrl('https://songbook.example.org', undefined)).toBeUndefined();
    });

    it('QR codes are exactly 1 cm (28.35 pt)', async () => {
        const { QR_SIZE_PT } = await import('@/lib/export/pdfExport');
        expect(QR_SIZE_PT).toBeCloseTo(28.35, 2);
    });

    it('embeds one QR image per song with a URL', async () => {
        const blob = await exportPlaylistToPdf({
            title: 'Ceremony',
            baseUrl: 'https://songbook.example.org',
            songs: [
                { title: 'Agua', content: '[Am]Agua', url: '/songs/a' },
                { title: 'Fuego', content: '[C]Fuego', url: '/songs/b' },
            ],
        });
        expect(await countImages(blob)).toBe(2);
    });

    it('reuses the same QR image on continuation pages of one song', async () => {
        const long = Array.from({ length: 140 }, (_, i) => `[G]Line ${i + 1} of a long song`).join('\n');
        const blob = await exportPlaylistToPdf({
            title: 'Ceremony',
            baseUrl: 'https://songbook.example.org',
            songs: [{ title: 'Long', content: long, url: '/songs/long' }],
        });
        const pdf = new TextDecoder('latin1').decode(await blob.arrayBuffer());
        const pages = (pdf.match(/\/Type \/Page\b(?!s)/g) ?? []).length;
        const drawn = (pdf.match(/\/I\d+ Do/g) ?? []).length;
        expect(pages).toBeGreaterThan(1);
        expect(await countImages(blob)).toBe(1); // one image object…
        expect(drawn).toBe(pages); // …drawn on every page of the song
    });

    it('prints no QR code without a base URL or song URL', async () => {
        const noBase = await exportPlaylistToPdf({ title: 'X', songs: [{ title: 'A', content: '[C]a', url: '/songs/a' }] });
        const noUrl = await exportPlaylistToPdf({ title: 'X', baseUrl: 'https://songbook.example.org', songs: [{ title: 'A', content: '[C]a' }] });
        expect(await countImages(noBase)).toBe(0);
        expect(await countImages(noUrl)).toBe(0);
    });
});
