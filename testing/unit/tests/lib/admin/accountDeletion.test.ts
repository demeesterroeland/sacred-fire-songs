import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  accountDeletionErrorKey,
  cancelAccountDeletion,
  requestAccountDeletion,
  runDueAccountDeletions,
  type AccountDeletionDeps,
} from '@/lib/admin/accountDeletion';
import { accountDeletionEnabled, isSchedulerRequest } from '@/lib/admin/scheduler';
import { SUSPENDED_BAN_DURATION } from '@/lib/admin/userSuspension';
import en from '@/messages/en';

const MEMBER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';
const SECOND = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12';
const DATE = '2026-12-22T10:00:00+00:00';
const SECRET = 'x'.repeat(32);

type Reply = { data?: unknown; error?: { hint?: string; message?: string } | null };

/** Records every call in order; `replies` answers a database function, `bans` the Auth calls. */
function world(opts: {
  replies?: Record<string, Reply | ((args: Record<string, unknown>) => Reply)>;
  bans?: boolean[];
  planned?: Array<{ user_id: string; was_suspended: boolean; started_at?: string | null }>;
  files?: (userId: string) => void;
  /** An undo while the daily run goes on: the row is gone once the list was read, and the profile has this status. */
  undoneDuringRun?: 'active' | 'suspended';
} = {}) {
  const calls: string[] = [];
  const bans = [...(opts.bans ?? [])];
  const rpc = async (name: string, args: Record<string, unknown> = {}) => {
    calls.push([name, ...Object.values(args)].join(' '));
    const reply = opts.replies?.[name];
    return { data: null, error: null, ...(typeof reply === 'function' ? reply(args) : reply) };
  };
  const from = (table: string) => {
    if (table === 'profiles') {
      return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { status: opts.undoneDuringRun }, error: null }) }) }) };
    }
    expect(table).toBe('account_deletions');
    const rows = opts.planned ?? [];
    return {
      select: () => ({
        eq: (_column: string, id: string) => ({
          maybeSingle: async () => ({ data: (!opts.undoneDuringRun && rows.find((row) => row.user_id === id)) || null, error: null }),
        }),
        is: async () => ({ data: rows.filter((row) => !row.started_at), error: null }),
      }),
    };
  };
  const adminClient = {
    rpc,
    from,
    auth: {
      admin: {
        updateUserById: async (id: string, { ban_duration }: { ban_duration: string }) => {
          calls.push(`ban ${id} ${ban_duration}`);
          return { error: bans.shift() === false ? { message: 'ban failed' } : null };
        },
      },
    },
  };
  const removeFiles = async (id: string) => {
    calls.push(`files ${id}`);
    opts.files?.(id);
    return 1;
  };
  const deps = { userClient: { rpc, from }, adminClient, targetId: MEMBER } as unknown as AccountDeletionDeps;
  return { calls, deps, run: () => runDueAccountDeletions(adminClient as never, removeFiles) };
}

let logged: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  logged = vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe('requestAccountDeletion', () => {
  it('blocks the account in the database and then in Auth, and returns the date', async () => {
    const { calls, deps } = world({ replies: { fn_request_account_deletion: { data: DATE } } });
    await expect(requestAccountDeletion({ ...deps, confirmEmail: 'member@sfs.example' })).resolves.toEqual({
      ok: true,
      deleteAfter: DATE,
    });
    expect(calls).toEqual([
      `fn_request_account_deletion ${MEMBER} member@sfs.example`,
      `ban ${MEMBER} ${SUSPENDED_BAN_DURATION}`,
    ]);
  });

  it('tries the Auth ban twice and keeps the request: the database blocks the account already', async () => {
    const { calls, deps } = world({ replies: { fn_request_account_deletion: { data: DATE } }, bans: [false, false] });
    await expect(requestAccountDeletion({ ...deps, confirmEmail: 'member@sfs.example' })).resolves.toMatchObject({ ok: true });
    expect(calls.filter((call) => call.startsWith('ban'))).toHaveLength(2);
    expect(logged).toHaveBeenCalled();
  });

  it.each(['not_allowed', 'not_found', 'already_requested', 'confirmation', 'last_admin'] as const)(
    'passes on the refusal %s without touching Auth',
    async (hint) => {
      const { calls, deps } = world({ replies: { fn_request_account_deletion: { error: { hint } } } });
      await expect(requestAccountDeletion({ ...deps, confirmEmail: 'x' })).resolves.toEqual({ ok: false, code: hint });
      expect(calls).toHaveLength(1);
    },
  );

  it('answers "failed" for an unknown database error', async () => {
    const { deps } = world({ replies: { fn_request_account_deletion: { error: { hint: 'something else' } } } });
    await expect(requestAccountDeletion({ ...deps, confirmEmail: 'x' })).resolves.toEqual({ ok: false, code: 'failed' });
  });

  it('refuses without the secret key, and input that is no text', async () => {
    const { calls, deps } = world();
    await expect(requestAccountDeletion({ ...deps, adminClient: null, confirmEmail: 'x' })).resolves.toEqual({
      ok: false,
      code: 'not_configured',
    });
    await expect(requestAccountDeletion({ ...deps, confirmEmail: 42 })).resolves.toEqual({ ok: false, code: 'confirmation' });
    await expect(requestAccountDeletion({ ...deps, targetId: 'nope', confirmEmail: 'x' })).resolves.toEqual({
      ok: false,
      code: 'not_found',
    });
    expect(calls).toEqual([]);
  });
});

describe('cancelAccountDeletion', () => {
  const planned = [{ user_id: MEMBER, was_suspended: false }];

  it('lifts the ban, undoes the deletion and links recordings that credit the person', async () => {
    const { calls, deps } = world({ planned });
    await expect(cancelAccountDeletion(deps)).resolves.toEqual({ ok: true });
    expect(calls).toEqual([
      `ban ${MEMBER} none`,
      `fn_cancel_account_deletion ${MEMBER}`,
      `fn_link_credited_recordings ${MEMBER}`,
    ]);
  });

  it('keeps the ban of an account that was suspended before', async () => {
    const { calls, deps } = world({ planned: [{ user_id: MEMBER, was_suspended: true }] });
    await expect(cancelAccountDeletion(deps)).resolves.toEqual({ ok: true });
    expect(calls).toEqual([`fn_cancel_account_deletion ${MEMBER}`]);
  });

  it('changes nothing when the ban cannot be lifted', async () => {
    const { calls, deps } = world({ planned, bans: [false] });
    await expect(cancelAccountDeletion(deps)).resolves.toEqual({ ok: false, code: 'failed' });
    expect(calls).toEqual([`ban ${MEMBER} none`]);
  });

  it('puts the ban back when the database refuses', async () => {
    const { calls, deps } = world({ planned, replies: { fn_cancel_account_deletion: { error: { hint: 'started' } } } });
    await expect(cancelAccountDeletion(deps)).resolves.toEqual({ ok: false, code: 'started' });
    expect(calls.at(-1)).toBe(`ban ${MEMBER} ${SUSPENDED_BAN_DURATION}`);
  });

  it('does not ban again when another admin undid it at the same moment', async () => {
    const { calls, deps } = world({ planned, replies: { fn_cancel_account_deletion: { error: { hint: 'not_requested' } } } });
    await expect(cancelAccountDeletion(deps)).resolves.toEqual({ ok: false, code: 'not_requested' });
    expect(calls.at(-1)).toBe(`fn_cancel_account_deletion ${MEMBER}`);
  });

  it('touches nothing when no deletion is planned', async () => {
    const { calls, deps } = world();
    await expect(cancelAccountDeletion(deps)).resolves.toEqual({ ok: false, code: 'not_requested' });
    expect(calls).toEqual([]);
  });
});

describe('runDueAccountDeletions', () => {
  const due = { fn_start_due_account_deletions: { data: [MEMBER, SECOND] }, fn_finish_account_deletion: { data: true } };

  it('removes the files of each account before the account itself', async () => {
    const { calls, run } = world({ replies: due });
    await expect(run()).resolves.toEqual({ deleted: 2, failed: 0 });
    expect(calls).toEqual([
      'fn_start_due_account_deletions',
      `files ${MEMBER}`,
      `fn_finish_account_deletion ${MEMBER}`,
      `files ${SECOND}`,
      `fn_finish_account_deletion ${SECOND}`,
    ]);
  });

  it('keeps an account whose files could not be removed, and goes on with the next', async () => {
    const { calls, run } = world({
      replies: due,
      files: (id) => {
        if (id === MEMBER) throw new Error('storage down');
      },
    });
    await expect(run()).resolves.toEqual({ deleted: 1, failed: 1 });
    expect(calls).not.toContain(`fn_finish_account_deletion ${MEMBER}`);
  });

  it('counts a database failure, and not an account that another run just deleted', async () => {
    const { run } = world({
      replies: {
        ...due,
        fn_finish_account_deletion: ({ p_user_id }) =>
          p_user_id === MEMBER ? { error: { message: 'deadlock' } } : { data: false },
      },
    });
    await expect(run()).resolves.toEqual({ deleted: 0, failed: 1 });
  });

  it('repairs the ban of accounts that still wait for their date', async () => {
    const { calls, run } = world({
      planned: [
        { user_id: MEMBER, was_suspended: false },
        { user_id: SECOND, was_suspended: false, started_at: DATE },
      ],
    });
    await expect(run()).resolves.toEqual({ deleted: 0, failed: 0 });
    expect(calls).toEqual(['fn_start_due_account_deletions', `ban ${MEMBER} ${SUSPENDED_BAN_DURATION}`]);
  });

  it.each([
    ['lifts the ban again when the account was restored meanwhile', 'active', [`ban ${MEMBER} none`]],
    ['keeps the ban of a restored account that is suspended', 'suspended', []],
  ] as const)('%s', async (_what, undoneDuringRun, after) => {
    const { calls, run } = world({ planned: [{ user_id: MEMBER, was_suspended: false }], undoneDuringRun });
    await run();
    expect(calls).toEqual(['fn_start_due_account_deletions', `ban ${MEMBER} ${SUSPENDED_BAN_DURATION}`, ...after]);
  });

  it('throws when the list cannot be read', async () => {
    const { run } = world({ replies: { fn_start_due_account_deletions: { error: { message: 'no database' } } } });
    await expect(run()).rejects.toThrow('no database');
  });
});

describe('configuration', () => {
  const env = { CRON_SECRET: SECRET, SUPABASE_SECRET_KEY: 'key' };

  it('is on only with the secret key and a scheduler secret of 32 characters or more', () => {
    expect(accountDeletionEnabled(env)).toBe(true);
    expect(accountDeletionEnabled({ ...env, CRON_SECRET: undefined })).toBe(false);
    expect(accountDeletionEnabled({ ...env, CRON_SECRET: 'x'.repeat(31) })).toBe(false);
    expect(accountDeletionEnabled({ ...env, SUPABASE_SECRET_KEY: ' ' })).toBe(false);
  });

  it('accepts only the exact secret as a bearer token', () => {
    expect(isSchedulerRequest(`Bearer ${SECRET}`, env)).toBe(true);
    for (const header of [null, '', SECRET, `Bearer ${SECRET}x`, `Bearer ${'y'.repeat(32)}`, 'Bearer ']) {
      expect(isSchedulerRequest(header, env)).toBe(false);
    }
    expect(isSchedulerRequest('Bearer ', { CRON_SECRET: '' })).toBe(false);
    expect(isSchedulerRequest('Bearer short', { CRON_SECRET: 'short' })).toBe(false);
  });
});

it('has a text for every error code', () => {
  for (const code of [
    'not_allowed', 'not_configured', 'not_found', 'already_requested', 'not_requested', 'confirmation', 'last_admin', 'started', 'failed',
  ] as const) {
    expect(en[accountDeletionErrorKey(code)], code).toMatch(/\w+\.$/);
  }
});
