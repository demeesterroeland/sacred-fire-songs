// Story 3.6.14 (#912): the link in the e-mail lets a person undo the deletion they asked for, without signing in.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  read: vi.fn(),
  cancel: vi.fn(),
  admin: null as unknown,
}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/lib/supabase/server', () => ({ createClient: async () => ({ auth: { getUser: async () => ({ data: { user: null } }) } }) }));
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => mocks.admin }));
vi.mock('@/lib/admin/accountDeletion', () => ({ requestAccountDeletion: vi.fn(), cancelAccountDeletion: mocks.cancel }));

import * as actions from '@/app/actions/accountDeletion';
import { keepAccountLink } from '@/lib/admin/keepAccount';

const ME = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const OTHER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';
const UNTIL = '2026-12-22T10:00:00.123456+00:00';
const tokenFor = (userId: string, deleteAfter: string) =>
  new URL(keepAccountLink('https://songs.example.org', userId, deleteAfter) ?? '').searchParams.get('token');

function keep(account: unknown, token: unknown) {
  expect(actions.keepAccountAction).toBeTypeOf('function');
  return actions.keepAccountAction(account, token);
}

beforeEach(() => {
  vi.stubEnv('CRON_SECRET', 's'.repeat(40));
  vi.spyOn(console, 'error').mockImplementation(() => {});
  mocks.read.mockReset().mockResolvedValue({ data: { delete_after: UNTIL, by_member: true }, error: null });
  mocks.cancel.mockReset().mockResolvedValue({ ok: true });
  mocks.admin = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mocks.read }) }) }) };
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('keepAccountAction', () => {
  it('undoes the deletion for the link of this request', async () => {
    await expect(keep(ME, tokenFor(ME, UNTIL))).resolves.toEqual({ ok: true });
    expect(mocks.cancel).toHaveBeenCalledWith({ userClient: mocks.admin, adminClient: mocks.admin, targetId: ME });
  });

  it.each<[string, () => [unknown, unknown]]>([
    ['another account', () => [ME, tokenFor(OTHER, UNTIL)]],
    ['an earlier request', () => [ME, tokenFor(ME, '2026-12-01T10:00:00Z')]],
    ['a token that is none', () => [ME, 'é'.repeat(64)]],
    ['no token', () => [ME, undefined]],
    ['no account', () => [undefined, tokenFor(ME, UNTIL)]],
    ['an account that is no id', () => ['x', tokenFor(ME, UNTIL)]],
  ])('refuses the link of %s', async (_what, link) => {
    await expect(keep(...link())).resolves.toEqual({ ok: false, code: 'not_requested' });
    expect(mocks.cancel).not.toHaveBeenCalled();
  });

  it('gives the same answer when there is no deletion, when an admin asked for it, and without a secret', async () => {
    const token = tokenFor(ME, UNTIL);
    mocks.read.mockResolvedValueOnce({ data: null, error: null });
    await expect(keep(ME, token)).resolves.toEqual({ ok: false, code: 'not_requested' });
    mocks.read.mockResolvedValueOnce({ data: { delete_after: UNTIL, by_member: false }, error: null });
    await expect(keep(ME, token)).resolves.toEqual({ ok: false, code: 'not_requested' });
    vi.stubEnv('CRON_SECRET', '');
    await expect(keep(ME, token)).resolves.toEqual({ ok: false, code: 'not_requested' });
    expect(mocks.cancel).not.toHaveBeenCalled();
  });

  it('passes on that the deletion has started', async () => {
    mocks.cancel.mockResolvedValue({ ok: false, code: 'started' });
    await expect(keep(ME, tokenFor(ME, UNTIL))).resolves.toEqual({ ok: false, code: 'started' });
  });

  it('says that it failed when the database cannot be read, and can be tried again', async () => {
    mocks.read.mockResolvedValueOnce({ data: null, error: { message: 'down' } });
    await expect(keep(ME, tokenFor(ME, UNTIL))).resolves.toEqual({ ok: false, code: 'failed' });
    mocks.read.mockRejectedValueOnce(new Error('network'));
    await expect(keep(ME, tokenFor(ME, UNTIL))).resolves.toEqual({ ok: false, code: 'failed' });
    mocks.admin = null;
    await expect(keep(ME, tokenFor(ME, UNTIL))).resolves.toEqual({ ok: false, code: 'not_configured' });
  });
});
