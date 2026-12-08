// @vitest-environment jsdom
// Story 3.6.13 (#887): the admin list of singer invitations, in the real English copy (RTL, L3).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { DICTIONARIES, translateFrom } from '@/lib/i18n';
import type { SingerInvitation, SingerInvitationStatus } from '@/lib/admin/singerInvitations';

const reveal = vi.fn();
vi.mock('@/lib/actions/singerInvitations', () => ({ revealSingerInvitation: (...a: unknown[]) => reveal(...a) }));
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => translateFrom(DICTIONARIES.en, DICTIONARIES.en, k, p),
  }),
}));

const { default: SingerInvitationsList } = await import('@/components/admin/SingerInvitationsList');

const invitation = (over: Partial<SingerInvitation> = {}): SingerInvitation => ({
  id: 'i1', created_at: '2026-12-07T10:00:00Z', inviter_id: 'm1', inviter_name: 'Mia', masked_email: 'si…@example.org',
  song_title: 'Agua', status: 'sent', joined: false, ...over,
});
const show = (rows: SingerInvitation[] | null, props: { page?: number; hasNext?: boolean; filter?: 'all' | 'sent' | 'blocked' } = {}) =>
  render(<SingerInvitationsList result={rows && { rows, hasNext: props.hasNext ?? false }} filter={props.filter ?? 'all'} page={props.page ?? 1} />);
const rows = () => screen.getAllByTestId('singer-invitation-row');

beforeEach(() => void reveal.mockReset());
afterEach(cleanup);

describe('SingerInvitationsList', () => {
  it('shows the hidden address, the song, the result, the date and who invited', () => {
    show([invitation()]);
    const text = rows()[0].textContent;
    for (const part of ['si…@example.org', 'Agua', 'Sent', 'Dec 7, 2026']) expect(text).toContain(part);
    expect(screen.getByRole('link', { name: 'Invited by Mia' }).getAttribute('href')).toBe('/admin/users/m1');
    expect(text).not.toContain('Singer joined');
  });

  it.each<[SingerInvitationStatus, string]>([
    ['failed', 'Sending failed'],
    ['reserved', 'Sending not confirmed'],
    ['skipped', 'Not sent: e-mail is not set up'],
    ['suppressed', 'Blocked: invited recently or account suspended'],
  ])('says what came of it: %s', (status, label) => {
    show([invitation({ status })]);
    expect(rows()[0].textContent).toContain(label);
  });

  it('says that the singer joined, and that a recording is gone', () => {
    show([invitation({ joined: true, song_title: null })]);
    expect(rows()[0].textContent).toContain('Singer joined');
    expect(rows()[0].textContent).toContain('Song or recording deleted');
  });

  it('shows the full address of one invitation only, after a click', async () => {
    reveal.mockResolvedValue({ ok: true, email: 'singer@example.org' });
    show([invitation(), invitation({ id: 'i2', masked_email: 'an…@example.org' })]);
    expect(reveal).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Show address: si…@example.org' }));
    expect(await within(rows()[0]).findByText('singer@example.org')).toBeTruthy();
    expect(reveal).toHaveBeenCalledExactlyOnceWith('i1');
    expect(within(rows()[0]).queryByRole('button')).toBeNull();
    expect(rows()[1].textContent).toContain('an…@example.org');
  });

  it('keeps the place of a keyboard user: the focus goes to the address that is shown', async () => {
    reveal.mockResolvedValue({ ok: true, email: 'singer@example.org' });
    show([invitation()]);
    fireEvent.click(screen.getByRole('button', { name: /Show address/ }));
    const address = await screen.findByText('singer@example.org');
    expect(document.activeElement).toBe(address);
  });

  it('tells two buttons with the same hidden address apart by song, date and member', () => {
    show([invitation(), invitation({ id: 'i2', song_title: 'Fuego', inviter_name: 'Ben' })]);
    const described = screen.getAllByRole('button').map((button) =>
      (button.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent).join(' '));
    expect(described).toEqual(['Agua · Dec 7, 2026 Invited by Mia', 'Fuego · Dec 7, 2026 Invited by Ben']);
  });

  it.each([
    ['the invitation is gone', () => reveal.mockResolvedValue({ ok: false, reason: 'gone' }), 'This invitation no longer exists.'],
    ['the database fails', () => reveal.mockResolvedValue({ ok: false, reason: 'error' }), 'The address could not be shown. Try again.'],
    ['the connection fails', () => reveal.mockRejectedValue(new Error('offline')), 'The address could not be shown. Try again.'],
  ])('keeps the address hidden and says why when %s', async (_, given, message) => {
    given();
    show([invitation()]);
    fireEvent.click(screen.getByRole('button', { name: /Show address/ }));
    expect((await screen.findByRole('alert')).textContent).toBe(message);
    expect(rows()[0].textContent).toContain('si…@example.org');
  });

  it('filters and pages with links, and a filter starts at the first page', () => {
    show([invitation()], { filter: 'sent', page: 2, hasNext: true });
    const filters = within(screen.getByRole('navigation', { name: 'Filter by result' }));
    expect(filters.getAllByRole('link').map((l) => [l.textContent, l.getAttribute('href')])).toEqual([
      ['All', '/admin/singer-invitations'],
      ['Sent', '/admin/singer-invitations?result=sent'],
      ['Failed or unclear', '/admin/singer-invitations?result=failed'],
      ['Blocked', '/admin/singer-invitations?result=blocked'],
    ]);
    expect(filters.getByRole('link', { current: 'page' }).textContent).toBe('Sent');
    expect(screen.getByRole('link', { name: 'Newer' }).getAttribute('href')).toBe('/admin/singer-invitations?result=sent');
    expect(screen.getByRole('link', { name: 'Older' }).getAttribute('href')).toBe('/admin/singer-invitations?result=sent&page=3');
  });

  it('has no paging when everything fits', () => {
    show([invitation()]);
    expect(screen.queryByRole('link', { name: 'Newer' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Older' })).toBeNull();
  });

  it('keeps "nothing found" and "could not be loaded" apart', () => {
    show([], { filter: 'blocked' });
    expect(screen.getByText('No invitations found.')).toBeTruthy();
    cleanup();
    show(null);
    expect(screen.getByRole('alert').textContent).toBe('The invitations could not be loaded. Try again later.');
    expect(screen.queryByText('No invitations found.')).toBeNull();
  });
});
