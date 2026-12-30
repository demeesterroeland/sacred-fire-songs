import { beforeAll, describe, expect, it, vi } from 'vitest';

/**
 * Story 3.6.10 (#719): the only place that clears `must_change_password`. It does so in the same admin
 * call that sets the new password, after the signed-in person (verified by the auth server) asked for it.
 */
type Mod = typeof import('@/lib/auth/changePassword');
let changePassword: Mod['changePassword'];
// Loaded dynamically so a missing module is an assertion failure (red), not an import error.
beforeAll(async () => {
  const path = '@/lib/auth/changePassword';
  const loaded = await import(path).catch(() => null);
  expect(loaded?.changePassword, 'lib/auth/changePassword must export changePassword').toBeTypeOf('function');
  changePassword = loaded.changePassword;
});

const FLAGGED = { id: 'u1', email: 'mia@sfs.example', app_metadata: { must_change_password: true } };
const FREE = { id: 'u1', email: 'mia@sfs.example', app_metadata: { provider: 'email' } };
const GOOD = 'My-own#Pass-2026';

type AuthErr = { code?: string; message: string } | null;
function setup(opts: {
  user?: typeof FLAGGED | null;
  admin?: boolean;
  adminError?: AuthErr;
  adminThrows?: boolean;
  probe?: 'same' | 'different' | { kind: 'error'; code?: string };
  probeThrows?: boolean;
  updateUserError?: AuthErr;
  signInError?: AuthErr;
} = {}) {
  const updateUserById = vi.fn(async () => {
    if (opts.adminThrows) throw new Error('network');
    return opts.adminError ? { data: { user: null }, error: opts.adminError } : { data: { user: { id: 'u1' } }, error: null };
  });
  const updateUser = vi.fn(async () => ({ error: opts.updateUserError ?? null }));
  const signInWithPassword = vi.fn(async () => ({ error: opts.signInError ?? null }));
  const passwordMatchesCurrent = vi.fn(async () => {
    if (opts.probeThrows) throw new Error('network');
    const probe = opts.probe ?? 'different';
    return typeof probe === 'string' ? { kind: probe } : probe;
  });
  const deps = {
    getUser: async () => (opts.user === undefined ? FLAGGED : opts.user),
    userAuth: { updateUser, signInWithPassword },
    admin: opts.admin === false ? null : { auth: { admin: { updateUserById } } },
    passwordMatchesCurrent,
  } as unknown as Parameters<Mod['changePassword']>[0];
  return { deps, updateUserById, updateUser, signInWithPassword, passwordMatchesCurrent };
}

describe('changePassword: person who must change a one-time password', () => {
  it('sets the new password and clears the flag in ONE admin call, then signs the person in again', async () => {
    const s = setup();
    expect(await changePassword(s.deps, GOOD)).toEqual({ ok: true, forced: true, signedIn: true });
    expect(s.updateUserById).toHaveBeenCalledTimes(1);
    // `password_set` travels in the same call: an invited person is not asked for a password again (#715 review).
    expect(s.updateUserById).toHaveBeenCalledWith('u1', {
      password: GOOD,
      app_metadata: { must_change_password: null },
      user_metadata: { password_set: true },
    });
    expect(s.signInWithPassword).toHaveBeenCalledWith({ email: 'mia@sfs.example', password: GOOD });
    expect(s.updateUser).not.toHaveBeenCalled();
  });

  it('refuses the one-time password itself and changes nothing (the auth server would accept it)', async () => {
    const s = setup({ probe: 'same' });
    expect(await changePassword(s.deps, GOOD)).toEqual({ ok: false, error: 'samePassword' });
    expect(s.passwordMatchesCurrent).toHaveBeenCalledWith('mia@sfs.example', GOOD);
    expect(s.updateUserById).not.toHaveBeenCalled();
  });

  it('gives a clear "notConfigured" error without the secret key, and changes nothing', async () => {
    const s = setup({ admin: false });
    expect(await changePassword(s.deps, GOOD)).toEqual({ ok: false, error: 'notConfigured' });
    expect(s.updateUser).not.toHaveBeenCalled();
    expect(s.passwordMatchesCurrent).not.toHaveBeenCalled();
  });

  it('keeps the flag and the old password when the admin call fails, so a retry works', async () => {
    const failing = setup({ adminError: { code: 'unexpected_failure', message: 'boom' } });
    expect(await changePassword(failing.deps, GOOD)).toEqual({ ok: false, error: 'failed' });
    expect(failing.signInWithPassword).not.toHaveBeenCalled();

    const throwing = setup({ adminThrows: true });
    expect(await changePassword(throwing.deps, GOOD)).toEqual({ ok: false, error: 'failed' });

    // The retry of the same request succeeds: nothing was changed by the failed attempts.
    const retry = setup();
    expect(await changePassword(retry.deps, GOOD)).toMatchObject({ ok: true });
  });

  it('fails closed when the probe cannot tell (rate limit, server error, network): nothing changes, a retry is possible', async () => {
    for (const probe of [{ kind: 'error', code: 'over_request_rate_limit' }, { kind: 'error' }, { kind: 'error', code: 'unexpected_failure' }] as const) {
      const s = setup({ probe });
      const result = await changePassword(s.deps, GOOD);
      expect(result, JSON.stringify(probe)).toEqual({ ok: false, error: probe.code === 'over_request_rate_limit' ? 'rateLimited' : 'unavailable' });
      expect(s.updateUserById).not.toHaveBeenCalled();
    }
    const throwing = setup({ probeThrows: true });
    expect(await changePassword(throwing.deps, GOOD)).toEqual({ ok: false, error: 'unavailable' });
    expect(throwing.updateUserById).not.toHaveBeenCalled();
  });

  it('maps the password policy error', async () => {
    const s = setup({ adminError: { code: 'weak_password', message: 'weak' } });
    expect(await changePassword(s.deps, 'abc')).toEqual({ ok: false, error: 'weakPassword' });
  });

  it('still succeeds when signing in again fails: flag cleared, password set, the person signs in with it', async () => {
    const s = setup({ signInError: { message: 'rate limited' } });
    expect(await changePassword(s.deps, GOOD)).toEqual({ ok: true, forced: true, signedIn: false });
  });
});

describe('changePassword: person without the flag (reset by e-mail, normal use)', () => {
  it('changes the password as the signed-in person, without the secret key, and records `password_set` in the same call', async () => {
    const s = setup({ user: FREE, admin: false });
    expect(await changePassword(s.deps, GOOD)).toEqual({ ok: true, forced: false, signedIn: true });
    expect(s.updateUser).toHaveBeenCalledWith({ password: GOOD, data: { password_set: true } });
    expect(s.updateUserById).not.toHaveBeenCalled();
  });

  it('maps the auth server answers same_password and weak_password', async () => {
    expect(await changePassword(setup({ user: FREE, updateUserError: { code: 'same_password', message: 'same' } }).deps, GOOD)).toEqual({ ok: false, error: 'samePassword' });
    expect(await changePassword(setup({ user: FREE, updateUserError: { code: 'weak_password', message: 'weak' } }).deps, GOOD)).toEqual({ ok: false, error: 'weakPassword' });
    expect(await changePassword(setup({ user: FREE, updateUserError: { message: 'boom' } }).deps, GOOD)).toEqual({ ok: false, error: 'failed' });
  });

  it('a flag that is not the strict boolean true does not take the flagged path', async () => {
    const s = setup({ user: { ...FREE, app_metadata: { must_change_password: 'true' } } as never, admin: false });
    expect(await changePassword(s.deps, GOOD)).toMatchObject({ ok: true, forced: false });
  });
});

describe('changePassword: known auth error codes reach the person', () => {
  const cases: Array<[string, string]> = [
    ['over_request_rate_limit', 'rateLimited'],
    ['over_email_send_rate_limit', 'rateLimited'],
    ['user_banned', 'accountSuspended'],
    ['session_not_found', 'unauthenticated'],
    ['bad_jwt', 'unauthenticated'],
    ['not_authenticated', 'unauthenticated'],
    ['unexpected_failure', 'failed'],
  ];

  it.each(cases)('own password change (no flag): %s → %s', async (code, error) => {
    const s = setup({ user: FREE, updateUserError: { code, message: 'x' } });
    expect(await changePassword(s.deps, GOOD)).toEqual({ ok: false, error });
  });

  it.each(cases)('admin password change (flag): %s → %s, nothing signed in again', async (code, error) => {
    const s = setup({ adminError: { code, message: 'x' } });
    expect(await changePassword(s.deps, GOOD)).toEqual({ ok: false, error });
    expect(s.signInWithPassword).not.toHaveBeenCalled();
  });
});

describe('changePassword: callers who must not get through', () => {
  it('refuses a signed-out caller before doing anything', async () => {
    const s = setup({ user: null });
    expect(await changePassword(s.deps, GOOD)).toEqual({ ok: false, error: 'unauthenticated' });
    expect(s.updateUser).not.toHaveBeenCalled();
    expect(s.updateUserById).not.toHaveBeenCalled();
  });

  it('refuses more than 72 bytes (UTF-8 bytes, not characters) with "tooLong", before any call', async () => {
    for (const long of ['a'.repeat(73), 'é'.repeat(37), '🙂'.repeat(19)]) {
      for (const user of [FLAGGED, FREE]) {
        const s = setup({ user });
        expect(await changePassword(s.deps, long), long.slice(0, 4)).toEqual({ ok: false, error: 'tooLong' });
        expect(s.passwordMatchesCurrent).not.toHaveBeenCalled();
        expect(s.updateUserById).not.toHaveBeenCalled();
        expect(s.updateUser).not.toHaveBeenCalled();
      }
    }
  });

  it('accepts exactly 72 bytes', async () => {
    for (const ok of ['a'.repeat(72), 'é'.repeat(36), '🙂'.repeat(18)]) {
      expect(await changePassword(setup().deps, ok), ok.slice(0, 4)).toMatchObject({ ok: true });
    }
  });

  it('refuses a missing, non-string or oversized password without any call', async () => {
    for (const bad of [undefined, null, 42, '', {}]) {
      const s = setup();
      expect(await changePassword(s.deps, bad), String(bad)).toEqual({ ok: false, error: 'invalid' });
      expect(s.updateUserById).not.toHaveBeenCalled();
      expect(s.updateUser).not.toHaveBeenCalled();
    }
  });
});
