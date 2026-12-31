/**
 * The page the service worker stores for everybody (Story 4.3.5, #361) must hold nothing about the visitor who happened
 * to be there when it was stored. It is asked for without cookies; the root layout does not look at the session either.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';

const VISITOR = { id: 'user-1234', email: 'visitor@example.org', user_metadata: { full_name: 'Visitor Name' } };
const mocks = vi.hoisted(() => ({ path: '/songs' as string | null, createClient: vi.fn() }));

vi.mock('next/font/google', () => ({ Geist: () => ({ variable: 'a' }), Geist_Mono: () => ({ variable: 'b' }) }));
vi.mock('next/headers', () => ({
  headers: async () => new Headers(mocks.path === null ? {} : { 'x-sfs-return-path': mocks.path }),
}));
vi.mock('@/lib/i18n/server', () => ({ getServerLocale: async () => 'en' }));
vi.mock('@/lib/songs/serverQueries', () => ({ getPublicSongCount: async () => 12 }));
vi.mock('@/lib/supabase/server', () => ({ createClient: mocks.createClient }));
vi.mock('@/lib/offline/buildId', () => ({ readBuildId: async () => 'build-7' }));

import RootLayout from '@/app/layout';

beforeEach(() => {
  mocks.createClient.mockReset().mockResolvedValue({
    auth: { getUser: async () => ({ data: { user: VISITOR } }) },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  });
});

/** Every element of the layout with its props, without rendering the components. */
function elements(node: ReactNode, found: ReactElement<Record<string, unknown>>[] = []) {
  Children.forEach(node, (child) => {
    if (!isValidElement<Record<string, unknown>>(child)) return;
    found.push(child);
    elements(child.props.children as ReactNode, found);
  });
  return found;
}

async function layoutFor(path: string | null) {
  mocks.path = path;
  const all = elements(await RootLayout({ children: 'page' }));
  const named = (name: string) =>
    all.find((el) => typeof el.type === 'function' && (el.type as { name?: string }).name === name)?.props;
  return { json: JSON.stringify(all.map((el) => el.props), (key, value) => (key === '_owner' ? undefined : value)), named };
}

describe('the root layout', () => {
  it('gives a normal page the visitor (so this test can fail)', async () => {
    const { json, named } = await layoutFor('/songs');
    expect(json).toContain(VISITOR.email);
    expect(named('LocaleProvider')).toMatchObject({ followServer: true });
    expect(named('OfflineModeProvider')).toMatchObject({ shell: false });
  });

  it('never looks at the session for the offline shell', async () => {
    const { json, named } = await layoutFor('/offline-shell');
    expect(mocks.createClient).not.toHaveBeenCalled();
    for (const fact of [VISITOR.id, VISITOR.email, VISITOR.user_metadata.full_name]) expect(json).not.toContain(fact);
    // The stored page cannot follow another language by asking the server again: it would reload without end.
    expect(named('LocaleProvider')).toMatchObject({ followServer: false });
    expect(named('OfflineModeProvider')).toMatchObject({ shell: true });
  });

  it('keeps the offline library up to date on normal pages only (#360)', async () => {
    expect((await layoutFor('/songs')).named('OfflineLibrarySync')).toMatchObject({ initialUser: { id: VISITOR.id } });
    // The shell shows when the server gave no usable answer: nothing to sync, and no ground to wipe.
    expect((await layoutFor('/offline-shell')).named('OfflineLibrarySync')).toBeUndefined();
  });

  it('reads from this device in the shell and from the server elsewhere (#362)', async () => {
    const shell = await layoutFor('/offline-shell');
    expect([!!shell.named('OfflineLibraryProvider'), !!shell.named('QueryProvider')]).toEqual([true, false]);
    const page = await layoutFor('/songs');
    expect([!!page.named('OfflineLibraryProvider'), !!page.named('QueryProvider')]).toEqual([false, true]);
  });

  it.each(['/songs', '/offline-shell'])('registers the service worker for this build on %s', async (path) => {
    expect((await layoutFor(path)).named('ServiceWorkerRegistrar')).toEqual({ buildId: 'build-7' });
  });
});
