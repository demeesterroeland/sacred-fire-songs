// @vitest-environment jsdom
// Story 4.3.7 (#363): offline every playlist save is greyed out with the hint and does nothing (L3).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const dict = DICTIONARIES.en as Record<string, string>;
const actions = vi.hoisted(() => ({
  addSongToPlaylist: vi.fn(async () => ({ added: true })),
  createPlaylist: vi.fn(async () => ({ id: 'new' })),
  deletePlaylist: vi.fn(async () => ({})),
  togglePlaylistVisibility: vi.fn(async () => ({})),
  renamePlaylist: vi.fn(async () => ({})),
  updatePlaylistDescription: vi.fn(async () => ({})),
  reorderPlaylistSongs: vi.fn(async () => ({})),
  removeSongFromPlaylist: vi.fn(async () => ({})),
  getPlaylistSongsForExport: vi.fn(async () => ({ songs: [] })),
}));
vi.mock('@/app/actions/playlistActions', () => actions);
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, v?: Record<string, string | number>) => (dict[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => String(v?.[n] ?? '')),
  }),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/library/playlists/p1',
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));
vi.mock('sonner', () => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn(), info: vi.fn(), loading: vi.fn() }) }));
vi.mock('@/lib/playlists/pickerQueries', () => ({
  fetchUserPlaylists: async () => [{ id: 'pl1', title: 'Fire songs' }],
  fetchContainingPlaylists: async () => new Set<string>(),
}));
vi.mock('@/lib/songUtils', () => ({
  fetchAllSongs: async () => [
    { id: 'a', title: 'Madre Tierra', author: 'Herbert', authors: [], aliases: [], sourceTitles: [], songKey: null, color: 'red', isPublic: true, createdAt: '2026-01-01T00:00:00Z', categories: [] },
  ],
}));

import { PlaylistContextMenu } from '@/components/playlists/PlaylistContextMenu';
import { PlaylistDetailClient } from '@/components/playlists/PlaylistDetailClient';
import { PlaylistDetailHeader } from '@/components/playlists/PlaylistDetailHeader';
import { CreatePlaylistForm } from '@/components/playlists/CreatePlaylistForm';
import { CreatePlaylistInput } from '@/components/playlists/CreatePlaylistInput';
import { PlaylistPicker } from '@/components/playlists/PlaylistPicker';
import DeleteConfirmationModal from '@/components/common/DeleteConfirmationModal';
import { AddSongsSheet } from '@/components/playlists/AddSongsSheet';

const HINT = 'Not available offline';
const OFFLINE_STATES: ConnectionState[] = ['offline', 'server-unreachable'];

function mount(forced: ConnectionState, ui: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const at = (state: ConnectionState) => (
    <QueryClientProvider client={client}>
      <OfflineModeProvider forced={state}>{ui}</OfflineModeProvider>
    </QueryClientProvider>
  );
  const view = render(at(forced));
  return { ...view, connectionBecomes: (state: ConnectionState) => view.rerender(at(state)) };
}
const greyedOut = (element: HTMLElement) => {
  expect((element as HTMLButtonElement).disabled || element.getAttribute('aria-disabled') === 'true').toBe(true);
  expect(element.getAttribute('title')).toBe(HINT);
};
const openMenu = () => fireEvent.keyDown(screen.getByRole('button', { name: dict['playlists.optionsAria'] }), { key: 'Enter' });

beforeEach(() => Object.values(actions).forEach((fn) => fn.mockClear()));
afterEach(cleanup);

describe('playlist menu (rename, visibility, delete, PDF)', () => {
  const menu = () => (
    <PlaylistContextMenu playlistId="p1" playlistTitle="Fire" isOwner isPublic={false} onRenameStart={vi.fn()} onGetLink={vi.fn()} onExportPdf={vi.fn()} />
  );

  it('works online', async () => {
    mount('online', menu());
    openMenu();
    const rename = await screen.findByRole('menuitem', { name: dict['playlists.context.rename'] });
    expect(rename.getAttribute('aria-disabled')).toBeNull();
  });

  it.each(OFFLINE_STATES)('greys out rename, visibility, delete and PDF export when %s, and keeps the link', async (forced) => {
    mount(forced, menu());
    openMenu();
    for (const key of ['playlists.context.rename', 'playlists.context.makePublic', 'playlists.context.delete', 'playlists.export.menu']) {
      greyedOut(await screen.findByRole('menuitem', { name: dict[key] }));
    }
    expect(screen.getByRole('menuitem', { name: dict['playlists.context.getLink'] }).getAttribute('aria-disabled')).toBeNull();
  });
});

describe('playlist page', () => {
  const items = [
    { id: 'i1', songTitle: 'Madre Tierra', songAuthor: 'Herbert', songId: 's1' },
    { id: 'i2', songTitle: 'Fire Song', songAuthor: 'Anna', songId: 's2' },
  ];

  it.each(OFFLINE_STATES)('greys out remove and "add songs" when %s', (forced) => {
    mount(forced, <PlaylistDetailClient playlistId="p1" initialItems={items} isOwner />);
    for (const button of screen.getAllByRole('button', { name: /Remove/ })) {
      expect((button as HTMLButtonElement).disabled).toBe(true);
      expect(button.getAttribute('title')).toBe(HINT);
    }
    greyedOut(screen.getByRole('button', { name: dict['playlists.detail.addSongs'] }));
    for (const handle of screen.getAllByRole('button', { name: dict['playlists.detail.dragToReorder'] })) {
      expect((handle as HTMLButtonElement).disabled).toBe(true);
    }
    expect(actions.removeSongFromPlaylist).not.toHaveBeenCalled();
  });

  it('keeps remove and "add songs" working online', () => {
    mount('online', <PlaylistDetailClient playlistId="p1" initialItems={items} isOwner />);
    const remove = screen.getAllByRole('button', { name: /Remove/ })[0];
    expect((remove as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(remove);
    expect(actions.removeSongFromPlaylist).toHaveBeenCalledWith('i1');
  });

  it.each(OFFLINE_STATES)('greys out visibility, PDF and the description in the header when %s', (forced) => {
    mount(forced, <PlaylistDetailHeader playlistId="p1" initialTitle="Fire" initialIsPublic={false} initialDescription="About" songCount={2} isOwner isLoggedIn />);
    greyedOut(screen.getByRole('button', { name: dict['playlists.context.makePublic'] }));
    greyedOut(screen.getByRole('button', { name: dict['playlists.export.menu'] }));
    greyedOut(screen.getByRole('button', { name: 'About' }));
  });
});

describe('creating a playlist', () => {
  it.each(OFFLINE_STATES)('is greyed out on the add page, and Enter does nothing, when %s', (forced) => {
    mount(forced, <CreatePlaylistForm />);
    const input = screen.getByLabelText(dict['playlists.add.namePlaceholder']);
    fireEvent.change(input, { target: { value: 'Night songs' } });
    greyedOut(screen.getByRole('button', { name: dict['playlists.add.submit'] }));
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(actions.createPlaylist).not.toHaveBeenCalled();
  });

  it('still creates online', async () => {
    mount('online', <CreatePlaylistForm />);
    fireEvent.change(screen.getByLabelText(dict['playlists.add.namePlaceholder']), { target: { value: 'Night songs' } });
    fireEvent.click(screen.getByRole('button', { name: dict['playlists.add.submit'] }));
    await waitFor(() => expect(actions.createPlaylist).toHaveBeenCalledWith('Night songs', expect.any(Boolean)));
  });

  it.each(OFFLINE_STATES)('has a greyed-out "new playlist" button on the list when %s', (forced) => {
    mount(forced, <CreatePlaylistInput />);
    greyedOut(screen.getByRole('button', { name: dict['playlists.newButton'] }));
  });
});

describe('adding a song to a playlist', () => {
  it.each(OFFLINE_STATES)('is greyed out in the picker when %s, and does nothing', async (forced) => {
    mount(forced, <PlaylistPicker compositionId="s1" userId="u1" />);
    fireEvent.click(screen.getByRole('button', { name: dict['playlists.picker.addToPlaylist'] }));
    greyedOut(await screen.findByRole('button', { name: dict['playlists.picker.newPlaylist'] }));
    const row = await screen.findByRole('checkbox', { name: 'Fire songs' });
    greyedOut(row);
    fireEvent.click(row);
    expect(actions.addSongToPlaylist).not.toHaveBeenCalled();
  });

  it.each(OFFLINE_STATES)('is greyed out in the "add songs" sheet when %s', async (forced) => {
    mount(forced, <AddSongsSheet playlistId="p1" existingCompositionIds={[]} open onClose={() => {}} />);
    const row = await screen.findByTestId('add-song-row');
    greyedOut(row);
    fireEvent.click(row);
    expect(actions.addSongToPlaylist).not.toHaveBeenCalled();
  });
});

describe('the connection drops while you are busy', () => {
  it.each(OFFLINE_STATES)('keeps the description you are typing when the app becomes %s, and saves it afterwards', async (state) => {
    const { connectionBecomes } = mount('online', <PlaylistDetailHeader playlistId="p1" initialTitle="Fire" initialIsPublic={false} initialDescription="About" songCount={2} isOwner isLoggedIn />);
    fireEvent.click(screen.getByRole('button', { name: 'About' }));
    const field = screen.getByDisplayValue('About');
    fireEvent.change(field, { target: { value: 'About the fire' } });
    connectionBecomes(state);
    fireEvent.blur(field);
    expect(screen.getByDisplayValue('About the fire')).toBeTruthy();
    expect(actions.updatePlaylistDescription).not.toHaveBeenCalled();
    connectionBecomes('online');
    fireEvent.blur(field);
    await waitFor(() => expect(actions.updatePlaylistDescription).toHaveBeenCalledWith('p1', 'About the fire'));
  });

  it.each(OFFLINE_STATES)('greys out Create in an open "new playlist" field when the app becomes %s, and Escape still closes it', (state) => {
    const { connectionBecomes } = mount('online', <CreatePlaylistInput />);
    fireEvent.click(screen.getByRole('button', { name: dict['playlists.newButton'] }));
    const field = screen.getByPlaceholderText(dict['playlists.new.placeholder']);
    fireEvent.change(field, { target: { value: 'Night songs' } });
    connectionBecomes(state);
    greyedOut(screen.getByRole('button', { name: dict['playlists.create'] }));
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(screen.getByDisplayValue('Night songs')).toBeTruthy();
    fireEvent.keyDown(field, { key: 'Escape' });
    expect(screen.queryByDisplayValue('Night songs')).toBeNull();
    expect(actions.createPlaylist).not.toHaveBeenCalled();
  });

  it.each(OFFLINE_STATES)('greys out Create in the picker when the app becomes %s', async (state) => {
    const { connectionBecomes } = mount('online', <PlaylistPicker compositionId="s1" userId="u1" />);
    fireEvent.click(screen.getByRole('button', { name: dict['playlists.picker.addToPlaylist'] }));
    fireEvent.click(await screen.findByRole('button', { name: dict['playlists.picker.newPlaylist'] }));
    fireEvent.change(screen.getByLabelText(dict['playlists.picker.newPlaylistName']), { target: { value: 'Night songs' } });
    connectionBecomes(state);
    greyedOut(screen.getByRole('button', { name: dict['playlists.picker.create'] }));
  });

  it.each(OFFLINE_STATES)('greys out "Yes, delete" in an open question when the app becomes %s, and Cancel still works', (state) => {
    const [onConfirm, onClose] = [vi.fn(), vi.fn()];
    const { connectionBecomes } = mount('online', <DeleteConfirmationModal isOpen onClose={onClose} onConfirm={onConfirm} title="Fire" message="Delete?" />);
    connectionBecomes(state);
    const confirm = screen.getByRole('button', { name: dict['common.yesDelete'] });
    greyedOut(confirm);
    fireEvent.click(confirm);
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: dict['common.cancel'] }));
    expect(onClose).toHaveBeenCalled();
  });
});
