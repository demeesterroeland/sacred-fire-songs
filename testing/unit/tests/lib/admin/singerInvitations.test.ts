// Story 3.6.13 (#887): reading the list of singer invitations and showing one address.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fetchSingerInvitations,
  parseInvitationFilter,
  parsePage,
  revealInvitationAddress,
  SINGER_INVITATIONS_PAGE_SIZE as SIZE,
} from '@/lib/admin/singerInvitations';

const ID = '88700000-0000-4000-8000-000000000001';
const row = (n: number) => ({
  id: `id-${n}`, created_at: '2026-12-07T10:00:00Z', inviter_id: 'm1', inviter_name: 'Mia', masked_email: 'si…@example.org',
  song_title: 'Agua', status: 'sent', joined: false,
});
const client = (data: unknown, error: unknown = null) => ({ rpc: vi.fn().mockResolvedValue({ data, error }) });

beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}));
afterEach(() => void vi.restoreAllMocks());

describe('the address bar', () => {
  it('reads a known filter, and all for anything else', () => {
    expect(['sent', 'failed', 'blocked', 'all'].map(parseInvitationFilter)).toEqual(['sent', 'failed', 'blocked', 'all']);
    expect([undefined, 'linked', ['sent', 'failed']].map(parseInvitationFilter)).toEqual(['all', 'all', 'all']);
  });

  it('reads a page number from 1, and the first page for anything else', () => {
    expect(['1', '3'].map(parsePage)).toEqual([1, 3]);
    expect([undefined, '0', '-2', '1.5', 'x', '99999999999', ['2']].map(parsePage)).toEqual([1, 1, 1, 1, 1, 1, 1]);
  });
});

describe('fetchSingerInvitations', () => {
  it('asks for one row more than a page, to know whether there is a next one', async () => {
    const db = client(Array.from({ length: SIZE + 1 }, (_, i) => row(i)));
    const result = await fetchSingerInvitations(db, 'sent', 2);
    expect(db.rpc).toHaveBeenCalledExactlyOnceWith('admin_list_singer_invitations', { p_filter: 'sent', p_limit: SIZE + 1, p_offset: SIZE });
    expect(result?.rows).toHaveLength(SIZE);
    expect(result?.hasNext).toBe(true);
  });

  it('has no next page when the rows fit', async () => {
    expect(await fetchSingerInvitations(client([row(1)]), 'all', 1)).toEqual({ rows: [row(1)], hasNext: false });
  });

  it('is null, not an empty list, when the database refuses or fails', async () => {
    expect(await fetchSingerInvitations(client(null, { code: '42501' }), 'all', 1)).toBeNull();
  });
});

describe('revealInvitationAddress', () => {
  it('returns the address', async () => {
    const db = client('singer@example.org');
    expect(await revealInvitationAddress(db, ID)).toEqual({ ok: true, email: 'singer@example.org' });
    expect(db.rpc).toHaveBeenCalledExactlyOnceWith('admin_reveal_singer_invitation', { p_invitation_id: ID });
  });

  it('says when the invitation is gone', async () => {
    expect(await revealInvitationAddress(client(null), ID)).toEqual({ ok: false, reason: 'gone' });
  });

  it('fails without an address when the database refuses', async () => {
    expect(await revealInvitationAddress(client(null, { code: '42501' }), ID)).toEqual({ ok: false, reason: 'error' });
  });

  it.each([undefined, 'x', { id: ID }])('does not ask the database for %j', async (id) => {
    const db = client('singer@example.org');
    expect(await revealInvitationAddress(db, id)).toEqual({ ok: false, reason: 'error' });
    expect(db.rpc).not.toHaveBeenCalled();
  });
});
