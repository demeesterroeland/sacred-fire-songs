/** Which part of the library the offline shell shows for an address (Story 4.3.5, #361). */
import { describe, expect, it } from 'vitest';
import { resolveShellView } from '@/lib/offline/shellView';

const ID = '11111111-1111-4111-8111-111111111111';

describe('resolveShellView', () => {
  it.each([
    ['/', { view: 'home' }],
    ['/songs', { view: 'songs' }],
    ['/songs/', { view: 'songs' }],
    [`/songs/${ID}`, { view: 'song', id: ID }],
    ['/library/playlists', { view: 'playlists' }],
    ['/library', { view: 'playlists' }],
    ['/library/recently-viewed', { view: 'history' }],
    [`/library/playlists/${ID}`, { view: 'playlist', id: ID }],
  ])('%s', (path, view) => {
    expect(resolveShellView(path)).toEqual(view);
  });

  it.each(['/songs/add', `/songs/${ID}/edit`, '/library/smart', '/account', '/songbooks/x', '/library/playlists/new', '/offline-shell'])(
    '%s has no offline view',
    (path) => {
      expect(resolveShellView(path)).toEqual({ view: 'none' });
    }
  );
});
