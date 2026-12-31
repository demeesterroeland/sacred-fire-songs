// UX v2 (#375): what the Playlists and Smart tabs of the Library show. Source-level checks for layout requests that
// have no runtime logic.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8');

describe('Library playlist pages', () => {
  it('the playlists page splits own private, own public and other public playlists, without the old blocks', () => {
    const page = read('app/library/playlists/page.tsx') + read('components/playlists/PlaylistSections.tsx');
    for (const id of ['your-private-playlists', 'your-public-playlists', 'other-public-playlists']) expect(page).toContain(id);
    expect(page).not.toContain('RecentlyViewed');
    expect(page).not.toContain('NewSinceLastVisit');
    expect(page).not.toContain('SmartPlaylistCard');
  });

  it('Smart playlists have no "My Drafts"', () => {
    const smart = read('app/library/smart/page.tsx');
    expect(smart).toContain('SmartPlaylistCard');
    expect(smart).not.toMatch(/librarySummary.drafts|MY_DRAFTS/);
  });

  it('own playlist rows offer Export PDF in their menu', () => {
    expect(read('components/playlists/PlaylistCard.tsx')).toMatch(/onExportPdf=\{exportPdf\}/);
    // Other members' public playlists: no export, no rename (they are never yours on this page).
    expect(read('components/playlists/PublicPlaylistCard.tsx')).not.toMatch(/onExportPdf|onRenameStart/);
  });
});
