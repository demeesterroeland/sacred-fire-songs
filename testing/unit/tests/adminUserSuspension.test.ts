import { describe, it, expect, vi } from 'vitest';
import {
  SUSPENDED_BAN_DURATION,
  SUSPENSION_REASON_MAX,
  normalizeSuspensionReason,
  reactivateUser,
  suspendUser,
  suspensionErrorCode,
  suspensionErrorKey,
  type SuspensionDeps,
} from '@/lib/admin/userSuspension';
import { isAccountSuspendedError } from '@/lib/auth/suspendedAccount';
import { authNoticeKey } from '@/lib/auth/notice';
import { errorKey } from '@/lib/errors/errorCode';

const TARGET = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';

type RpcResult = { data: unknown; error: { code?: string; message: string; hint?: string } | null };

function makeDeps(opts: { rpc?: RpcResult[]; ban?: { error: unknown }[]; adminClient?: null } = {}) {
  const rpcResults = [...(opts.rpc ?? [])];
  const banResults = [...(opts.ban ?? [])];
  const rpc = vi.fn(async () => rpcResults.shift() ?? { data: null, error: null });
  const updateUserById = vi.fn(async () => banResults.shift() ?? { error: null });
  const deps: SuspensionDeps = {
    userClient: { rpc } as unknown as SuspensionDeps['userClient'],
    adminClient: (opts.adminClient === null
      ? null
      : { auth: { admin: { updateUserById } } }) as unknown as SuspensionDeps['adminClient'],
    targetId: TARGET,
  };
  return { deps, rpc, updateUserById };
}

const dbError = (hint: string, code = '42501') => ({ data: null, error: { code, message: 'x', hint } });

describe('normalizeSuspensionReason', () => {
  it('trims the reason', () => {
    expect(normalizeSuspensionReason('  spam links  ')).toBe('spam links');
  });
  it('returns null for blank or non-string input', () => {
    expect(normalizeSuspensionReason('   ')).toBeNull();
    expect(normalizeSuspensionReason(undefined)).toBeNull();
    expect(normalizeSuspensionReason(42)).toBeNull();
  });
  it('returns null when the reason is too long', () => {
    expect(normalizeSuspensionReason('x'.repeat(SUSPENSION_REASON_MAX))).toHaveLength(SUSPENSION_REASON_MAX);
    expect(normalizeSuspensionReason('x'.repeat(SUSPENSION_REASON_MAX + 1))).toBeNull();
  });
});

describe('suspensionErrorCode', () => {
  it.each([
    ['not_admin', 'not_admin'],
    ['self', 'self'],
    ['last_admin', 'last_admin'],
    ['not_found', 'not_found'],
    ['already_suspended', 'already_suspended'],
    ['not_suspended', 'not_suspended'],
    ['reason_required', 'reason_required'],
  ])('maps the database hint %s', (hint, expected) => {
    expect(suspensionErrorCode({ hint, message: 'm' })).toBe(expected);
  });
  it('falls back to failed for an unknown error', () => {
    expect(suspensionErrorCode({ hint: 'weird', message: 'm' })).toBe('failed');
    expect(suspensionErrorCode(null)).toBe('failed');
  });
  it('has a translation key for every code', () => {
    for (const code of [
      'not_admin', 'not_configured', 'self', 'last_admin', 'not_found',
      'already_suspended', 'not_suspended', 'reason_required', 'invalid_target', 'failed',
    ] as const) {
      expect(suspensionErrorKey(code)).toMatch(/^admin\.suspend\.error\./);
    }
  });
});

describe('suspendUser', () => {
  it('suspends in the database, then bans the auth user', async () => {
    const { deps, rpc, updateUserById } = makeDeps();
    const result = await suspendUser({ ...deps, reason: 'abusive comments' });
    expect(result).toEqual({ ok: true });
    expect(rpc).toHaveBeenCalledWith('fn_admin_set_user_suspension', {
      p_target: TARGET,
      p_suspend: true,
      p_reason: 'abusive comments',
    });
    expect(updateUserById).toHaveBeenCalledWith(TARGET, { ban_duration: SUSPENDED_BAN_DURATION });
    expect(rpc.mock.invocationCallOrder[0]).toBeLessThan(updateUserById.mock.invocationCallOrder[0]);
  });

  it('refuses a missing reason before touching anything', async () => {
    const { deps, rpc, updateUserById } = makeDeps();
    expect(await suspendUser({ ...deps, reason: '  ' })).toEqual({ ok: false, code: 'reason_required' });
    expect(rpc).not.toHaveBeenCalled();
    expect(updateUserById).not.toHaveBeenCalled();
  });

  it('refuses a target that is not a uuid', async () => {
    const { deps, rpc } = makeDeps();
    expect(await suspendUser({ ...deps, targetId: 'nope', reason: 'r' })).toEqual({ ok: false, code: 'invalid_target' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('refuses when the admin client is not configured, changing nothing', async () => {
    const { deps, rpc } = makeDeps({ adminClient: null });
    expect(await suspendUser({ ...deps, reason: 'r' })).toEqual({ ok: false, code: 'not_configured' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each(['self', 'last_admin', 'not_admin', 'not_found'])(
    'passes the database refusal %s through and does not ban',
    async (hint) => {
      const { deps, updateUserById } = makeDeps({ rpc: [dbError(hint)] });
      expect(await suspendUser({ ...deps, reason: 'r' })).toEqual({ ok: false, code: hint });
      expect(updateUserById).not.toHaveBeenCalled();
    },
  );

  it('refuses when the user is already suspended, but makes sure the ban is in place', async () => {
    const { deps, updateUserById } = makeDeps({ rpc: [dbError('already_suspended')] });
    expect(await suspendUser({ ...deps, reason: 'r' })).toEqual({ ok: false, code: 'already_suspended' });
    expect(updateUserById).toHaveBeenCalledExactlyOnceWith(TARGET, { ban_duration: SUSPENDED_BAN_DURATION });
  });

  it('logs a rollback that the database refuses', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { deps } = makeDeps({ rpc: [{ data: null, error: null }, dbError('not_admin')], ban: [{ error: { message: 'boom' } }] });
    expect(await suspendUser({ ...deps, reason: 'r' })).toEqual({ ok: false, code: 'failed' });
    expect(log).toHaveBeenCalledWith(expect.stringContaining('rollback failed'), expect.objectContaining({ hint: 'not_admin' }));
    log.mockRestore();
  });

  it('rolls the database back when the ban fails', async () => {
    const { deps, rpc, updateUserById } = makeDeps({ ban: [{ error: { message: 'boom' } }] });
    const result = await suspendUser({ ...deps, reason: 'r' });
    expect(result).toEqual({ ok: false, code: 'failed' });
    expect(updateUserById).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledTimes(2);
    expect(rpc).toHaveBeenLastCalledWith('fn_admin_set_user_suspension', expect.objectContaining({
      p_target: TARGET,
      p_suspend: false,
    }));
  });
});

describe('reactivateUser', () => {
  it('reactivates in the database, then lifts the ban', async () => {
    const { deps, rpc, updateUserById } = makeDeps();
    expect(await reactivateUser(deps)).toEqual({ ok: true });
    expect(rpc).toHaveBeenCalledWith('fn_admin_set_user_suspension', {
      p_target: TARGET,
      p_suspend: false,
      p_reason: null,
    });
    expect(updateUserById).toHaveBeenCalledWith(TARGET, { ban_duration: 'none' });
  });

  it('refuses when the user is not suspended, but makes sure the ban is lifted (repairs a half-done change)', async () => {
    const { deps, updateUserById } = makeDeps({ rpc: [dbError('not_suspended')] });
    expect(await reactivateUser(deps)).toEqual({ ok: false, code: 'not_suspended' });
    expect(updateUserById).toHaveBeenCalledExactlyOnceWith(TARGET, { ban_duration: 'none' });
  });

  it('refuses when the admin client is not configured, changing nothing', async () => {
    const { deps, rpc } = makeDeps({ adminClient: null });
    expect(await reactivateUser(deps)).toEqual({ ok: false, code: 'not_configured' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('suspends again when lifting the ban fails, so state stays consistent', async () => {
    const { deps, rpc } = makeDeps({ ban: [{ error: { message: 'boom' } }] });
    expect(await reactivateUser(deps)).toEqual({ ok: false, code: 'failed' });
    expect(rpc).toHaveBeenCalledTimes(2);
    expect(rpc).toHaveBeenLastCalledWith('fn_admin_set_user_suspension', expect.objectContaining({
      p_suspend: true,
    }));
  });
});

describe('isAccountSuspendedError (proxy)', () => {
  it('is true for the banned-user answer of the auth service', () => {
    expect(isAccountSuspendedError({ name: 'AuthApiError', status: 403, code: 'user_banned', message: 'User is banned' })).toBe(true);
  });
  it('is false for other errors and for no error', () => {
    expect(isAccountSuspendedError({ code: 'bad_jwt', message: 'x' })).toBe(false);
    expect(isAccountSuspendedError({ message: 'Auth session missing!' })).toBe(false);
    expect(isAccountSuspendedError(null)).toBe(false);
    expect(isAccountSuspendedError(undefined)).toBe(false);
  });
});

describe('suspended account notices', () => {
  it('shows a dedicated sentence on the sign-in page', () => {
    expect(authNoticeKey('account_suspended')).toBe('auth.notice.accountSuspended');
  });
  it('maps the banned-user answer of the auth service', () => {
    expect(errorKey({ code: 'user_banned', message: 'User is banned' })).toBe('errors.auth.accountSuspended');
  });
});
