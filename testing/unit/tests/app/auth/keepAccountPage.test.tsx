// @vitest-environment jsdom
// Story 3.6.14 (#912): the page behind the button in the e-mail. Opening it changes nothing: mail scanners open links.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { DICTIONARIES, interpolate } from '@/lib/i18n';
import { shouldRedirectToLogin } from '@/lib/supabase/routeAccess';

const keep = vi.hoisted(() => vi.fn());
vi.mock('@/app/actions/accountDeletion', () => ({ keepAccountAction: keep }));
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => interpolate((DICTIONARIES.en as Record<string, string>)[k] ?? k, p),
  }),
}));

interface PageModule {
  default: (props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) => Promise<ReactElement>;
  metadata: Metadata;
}
const pages = import.meta.glob<PageModule>('/app/auth/keep-account/page.tsx');

async function loadPage(): Promise<PageModule> {
  const load = pages['/app/auth/keep-account/page.tsx'];
  expect(load, 'the page /auth/keep-account').toBeTypeOf('function');
  return load();
}

async function open() {
  const page = await loadPage();
  render(await page.default({ searchParams: Promise.resolve({ account: 'a1', token: 't1' }) }));
}
const tap = () => fireEvent.click(screen.getByRole('button', { name: 'Keep my account' }));

beforeEach(() => keep.mockReset().mockResolvedValue({ ok: true }));
afterEach(cleanup);

describe('/auth/keep-account', () => {
  it('opens for somebody who is signed out, and keeps its address to itself', async () => {
    const { metadata } = await loadPage();
    expect(shouldRedirectToLogin('/auth/keep-account', false)).toBe(false);
    expect(metadata.referrer).toBe('no-referrer');
    expect(metadata.robots).toMatchObject({ index: false });
  });

  it('asks first, then keeps the account and leads to sign-in', async () => {
    await open();
    expect(screen.getByRole('heading', { name: 'Keep your account?' })).toBeTruthy();
    expect(keep).not.toHaveBeenCalled();

    tap();
    expect(await screen.findByRole('heading', { name: 'You keep your account' })).toBeTruthy();
    expect(keep).toHaveBeenCalledExactlyOnceWith('a1', 't1');
    // Said aloud too: the button that had the focus is gone.
    expect(screen.getByRole('status').textContent).toBe('The deletion is undone. You can sign in again.');
    expect(screen.getByRole('link', { name: 'Sign in' }).getAttribute('href')).toBe('/auth/login');
    expect(screen.queryByRole('button', { name: 'Keep my account' })).toBeNull();
  });

  it('says that the link no longer works, and that signing in may work already', async () => {
    keep.mockResolvedValue({ ok: false, code: 'not_requested' });
    await open();
    tap();
    expect((await screen.findByRole('alert')).textContent).toContain('This link no longer works');
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Keep my account' })).toBeNull();
  });

  it('says that it is too late once the deletion has started', async () => {
    keep.mockResolvedValue({ ok: false, code: 'started' });
    await open();
    tap();
    expect((await screen.findByRole('alert')).textContent).toBe(DICTIONARIES.en['deletion.admin.started']);
    expect(screen.queryByRole('button', { name: 'Keep my account' })).toBeNull();
  });

  it.each([
    ['the server answers so', () => keep.mockResolvedValueOnce({ ok: false, code: 'failed' })],
    ['the connection drops', () => keep.mockRejectedValueOnce(new Error('network'))],
  ])('can be tried again when it failed because %s', async (_why, fail) => {
    fail();
    await open();
    tap();
    expect(await screen.findByRole('alert')).toBeTruthy();
    tap();
    expect(await screen.findByRole('heading', { name: 'You keep your account' })).toBeTruthy();
  });
});
