// UX v2 (#375): source-level checks for the layout of the song page that have no runtime logic.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DICTIONARIES, SUPPORTED_LOCALES } from '@/lib/i18n';

const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8');

describe('Song page toolbar', () => {
  it('shows the reader toolbar (Chords · A− · A+) above the version switch', () => {
    const page = read('app/songs/[id]/page.tsx');
    const toolbar = page.indexOf('<ReaderToolbar');
    const versions = page.indexOf('<SongVersionSwitch');
    expect(toolbar).toBeGreaterThan(0);
    expect(versions).toBeGreaterThan(toolbar);
  });
});

describe('Song page, private song', () => {
  const page = read('app/songs/[id]/page.tsx');
  it('draws the title lighter when the song is private, in every title copy', () => {
    expect(page).toMatch(/const titleColour = song\.is_public \? 'text-fg' : 'text-fg-subtle'/);
    // Owner (third round): only a private song gets an icon after the title (lock); a public one gets no globe.
    expect(page).not.toMatch(/<VisibilityIcon isPublic=\{!!song\.is_public\}/);
    expect(page.match(/\{!song\.is_public && <VisibilityIcon isPublic=\{false\}/g)).toHaveLength(3);
    expect(page.match(/titleColour/g)!.length).toBeGreaterThanOrEqual(4); // declaration + sticky + phone h1 + desktop h1
  });
  it('offers Make public only to the owner or an admin of a private song', () => {
    expect(page).toMatch(/onPublish: !song\.is_public && \(song\.owner_id === user\?\.id \|\| isAdmin\)/);
  });
});

describe('Song page title and details', () => {
  const page = read('app/songs/[id]/page.tsx');

  it('never cuts the desktop title', () => {
    expect(page).not.toMatch(/<h1 className="[^"]*truncate/);
  });

  it('moves focus before a press on pause removes the toolbar', () => {
    expect(page).toContain('metaToggleRef.current?.focus()');
    expect(read('components/song/SongMetaLines.tsx')).toContain('ref={toggleRef}');
  });

  it('names what the disclosure opens', () => {
    const meta = read('components/song/SongMetaLines.tsx');
    expect(meta).toContain("song.meta.showDetails");
    expect(meta).toContain("song.meta.hideDetails");
    for (const locale of SUPPORTED_LOCALES) {
      const d = DICTIONARIES[locale] as Record<string, string>;
      expect(d['song.meta.showDetails'], locale).toMatch(/\S/);
      expect(d['song.meta.hideDetails'], locale).toMatch(/\S/);
      expect(d, locale).not.toHaveProperty(['song.meta.showTags']);
    }
  });
});
