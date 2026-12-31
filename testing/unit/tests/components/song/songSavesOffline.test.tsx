// @vitest-environment jsdom
// Story 4.3.7 (#363): offline every song save is greyed out with the hint and does nothing (L3): the song form, the
// song menu, linking a song as a version, suggesting one.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DICTIONARIES, interpolate } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const dict = DICTIONARIES.en as Record<string, string>;
const calls = vi.hoisted(() => ({
  mutate: vi.fn(),
  link: vi.fn(),
  preview: vi.fn(),
  linkSearch: vi.fn(),
  suggest: vi.fn(),
  suggestSearch: vi.fn(),
}));

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => interpolate(dict[k] ?? k, p),
  }),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1' }, loading: false }) }));
vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
  useMutation: () => ({ mutate: calls.mutate, isPending: false }),
}));
vi.mock('@/components/song/CategorySelector', () => ({ default: () => null }));
vi.mock('@/components/song/ArtistTagInput', () => ({ ArtistTagInput: () => null }));
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({}) }));
vi.mock('@/app/actions/linkSong', () => ({
  searchSongsToLinkTo: (...a: unknown[]) => calls.linkSearch(...a),
  previewSongLink: (...a: unknown[]) => calls.preview(...a),
  linkSongAsVersion: (...a: unknown[]) => calls.link(...a),
}));
vi.mock('@/app/actions/linkSuggestion', () => ({
  searchSongsToSuggest: (...a: unknown[]) => calls.suggestSearch(...a),
  suggestSongLink: (...a: unknown[]) => calls.suggest(...a),
}));

import SongForm from '@/components/song/SongForm';
import { SongMenuSheet } from '@/components/song/SongMenuSheet';
import { LinkSongSheet } from '@/components/song/LinkSongSheet';
import { SuggestSongSheet } from '@/components/song/SuggestSongSheet';

const HINT = 'Not available offline';
const OFFLINE_STATES: ConnectionState[] = ['offline', 'server-unreachable'];
const SOURCE = '550e8400-e29b-41d4-a716-446655440001';
const TARGET = '550e8400-e29b-41d4-a716-446655440002';
const SUMMARY = {
  source_id: SOURCE, source_title: 'Weyo B', target_id: TARGET, target_title: 'Weyo wey yanna', versions: 1, recordings: 0,
  playlist_items: 0, favourites: 0, favourites_merged: 0, categories_added: 0, aliases_added: [], catalog_slug: 'none',
  catalog_keys_cleared: 0, translations: 0,
};

const mount = (forced: ConnectionState, ui: React.ReactNode) => render(<OfflineModeProvider forced={forced}>{ui}</OfflineModeProvider>);
const greyedOut = (element: HTMLElement) => {
  expect((element as HTMLButtonElement).disabled || element.getAttribute('aria-disabled') === 'true').toBe(true);
  expect(element.getAttribute('title')).toBe(HINT);
};

beforeEach(() => {
  Object.values(calls).forEach((fn) => fn.mockReset());
  calls.linkSearch.mockResolvedValue({ songs: [{ id: TARGET, title: 'Weyo wey yanna', original_author: 'Traditional' }] });
  calls.preview.mockResolvedValue({ summary: SUMMARY });
  calls.suggestSearch.mockResolvedValue({ songs: [{ id: TARGET, title: 'Weyo wey yanna', original_author: null, versionCount: 1, alreadySuggested: false }] });
});
afterEach(cleanup);

describe('song form', () => {
  const fill = () => {
    fireEvent.change(screen.getByLabelText(dict['songForm.field.title']), { target: { value: 'Morning Sun' } });
    fireEvent.change(screen.getByPlaceholderText('[Dm]Abre tus alas [A7]pajaro volar [Dm]'), { target: { value: '[Am]La la' } });
  };

  it.each(OFFLINE_STATES)('has greyed-out save buttons, and submitting saves nothing, when %s', async (forced) => {
    mount(forced, <SongForm mode="create" />);
    greyedOut(screen.getByRole('button', { name: dict['songForm.saveAsDraft'] }));
    greyedOut(screen.getByRole('button', { name: dict['songForm.publishSong'] }));
    fill();
    await act(async () => {
      fireEvent.submit(screen.getByRole('button', { name: dict['songForm.publishSong'] }).closest('form')!);
    });
    expect(calls.mutate).not.toHaveBeenCalled();
  });

  it('saves online', async () => {
    mount('online', <SongForm mode="create" />);
    fill();
    await act(async () => {
      fireEvent.submit(screen.getByRole('button', { name: dict['songForm.publishSong'] }).closest('form')!);
    });
    expect(calls.mutate).toHaveBeenCalledTimes(1);
  });
});

describe('song menu', () => {
  const props = () => ({
    open: true,
    onOpenChange: vi.fn(),
    title: 'River Song',
    actions: {
      onShare: vi.fn(),
      edit: { href: '/songs/s1/edit' },
      onDelete: vi.fn(),
      onPublish: vi.fn(),
      onLinkAsVersion: vi.fn(),
      onSuggestAsVersion: vi.fn(),
    },
    speed: 3, onSpeed: vi.fn(), scrolling: false, keepAwake: true, onKeepAwakeChange: vi.fn(), awakeSupported: true,
  });

  it.each(OFFLINE_STATES)('greys out edit, delete, publish and linking, and keeps Share, when %s', (forced) => {
    const p = props();
    mount(forced, <SongMenuSheet {...p} />);
    greyedOut(screen.getByText(dict['song.edit']).closest('[aria-disabled]') as HTMLElement);
    for (const key of ['song.delete', 'song.menu.publish', 'song.menu.linkAsVersion', 'song.menu.suggestAsVersion']) {
      const button = screen.getByRole('button', { name: dict[key] });
      greyedOut(button);
      fireEvent.click(button);
    }
    expect(p.actions.onDelete).not.toHaveBeenCalled();
    expect(p.actions.onPublish).not.toHaveBeenCalled();
    expect(p.actions.onLinkAsVersion).not.toHaveBeenCalled();
    expect(p.actions.onSuggestAsVersion).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: dict['song.share'] }));
    expect(p.actions.onShare).toHaveBeenCalledTimes(1);
  });

  it('keeps the edit link and the delete action online', () => {
    const p = props();
    mount('online', <SongMenuSheet {...p} />);
    expect(screen.getByRole('link', { name: dict['song.edit'] }).getAttribute('href')).toBe('/songs/s1/edit');
    fireEvent.click(screen.getByRole('button', { name: dict['song.delete'] }));
    expect(p.actions.onDelete).toHaveBeenCalledTimes(1);
  });
});

describe('linking a song as a version', () => {
  it.each(OFFLINE_STATES)('has a greyed-out Confirm that links nothing when %s', async (forced) => {
    mount(forced, <LinkSongSheet open onOpenChange={vi.fn()} sourceId={SOURCE} sourceTitle="Weyo B" onLinked={vi.fn()} />);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search songs' }), { target: { value: 'weyo' } });
    const option = await screen.findByRole('button', { name: /Weyo wey yanna/ });
    await act(async () => { fireEvent.click(option); });
    const confirm = await screen.findByRole('button', { name: dict['song.link.confirm'] });
    greyedOut(confirm);
    fireEvent.click(confirm);
    expect(calls.link).not.toHaveBeenCalled();
  });
});

describe('suggesting a song as a version', () => {
  it.each(OFFLINE_STATES)('has a greyed-out Send that sends nothing when %s', async (forced) => {
    mount(forced, <SuggestSongSheet open onOpenChange={vi.fn()} sourceId={SOURCE} sourceTitle="Weyo B" onSent={vi.fn()} />);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search songs' }), { target: { value: 'weyo' } });
    const option = await screen.findByRole('button', { name: 'Pick Weyo wey yanna' });
    await act(async () => { fireEvent.click(option); });
    const send = screen.getByTestId('suggest-send');
    greyedOut(send);
    fireEvent.click(send);
    expect(calls.suggest).not.toHaveBeenCalled();
  });
});
