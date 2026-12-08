// Story 3.6.7 (#674): the server action behind the attribution dialog: real wiring, fake services.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const createClient = vi.fn();
const createAdminClient = vi.fn();
const sendMail = vi.fn();
const headersGet = vi.fn();

vi.mock('@/lib/supabase/server', () => ({ createClient: () => createClient() }));
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => createAdminClient() }));
vi.mock('@/lib/notifications/mailer', () => ({ sendMail: (m: unknown) => sendMail(m) }));
vi.mock('next/headers', () => ({ headers: async () => ({ get: (n: string) => headersGet(n) }) }));

import { updateSingerAttribution } from '@/lib/actions/singerAttribution';

const OWNER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';
const TAKE = '11111111-1111-4111-8111-111111111111';

const RESERVED = { outcome: 'reserved', invitation_id: '22222222-2222-4222-8222-222222222222', email: 'ana@example.org', owner_name: 'Bart', song_title: 'Wachuma Song' };

/** A chain like supabase-js builds: every call returns the chain; awaiting it gives the result. */
function chain(result: { data: unknown; error: unknown }) {
  const calls: Array<[string, unknown[]]> = [];
  const b: Record<string, unknown> = {};
  for (const m of ['update', 'delete', 'select', 'eq', 'is', 'maybeSingle']) {
    b[m] = (...args: unknown[]) => {
      calls.push([m, args]);
      return b;
    };
  }
  b.then = (resolve: (v: unknown) => unknown) => resolve(result);
  return { b, calls };
}

let user: { id: string } | null;
let suspended: boolean;
let updateResult: { data: unknown; error: unknown };
let shareChain: ReturnType<typeof chain>;
let takeResult: { data: unknown; error: unknown };
let adminRpc: ReturnType<typeof vi.fn>;
let processResult: unknown;
let updateChain: ReturnType<typeof chain>;
const env = { ...process.env };

beforeEach(() => {
  vi.clearAllMocks();
  process.env = { ...env, NODE_ENV: 'test' };
  delete process.env.SMTP_HOST;
  delete process.env.SITE_URL;
  delete process.env.INVITE_PLUS_ALIASES_SEPARATELY;
  user = { id: OWNER };
  suspended = false;
  updateResult = { data: [{ id: TAKE }], error: null };
  takeResult = { data: { id: TAKE }, error: null };
  processResult = RESERVED;
  shareChain = chain({ data: null, error: null });
  adminRpc = vi.fn(async (fn: string) => (fn === 'fn_process_singer_invite' ? { data: processResult, error: null } : { data: null, error: null }));
  createAdminClient.mockReturnValue({ rpc: adminRpc });
  headersGet.mockReturnValue(null);
  sendMail.mockResolvedValue(true);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  createClient.mockImplementation(async () => ({
    auth: { getUser: async () => ({ data: { user } }) },
    rpc: async (fn: string) => (fn === 'fn_is_suspended' ? { data: suspended, error: null } : { data: null, error: null }),
    from: (table: string) => {
      if (table === 'recording_shares') return shareChain.b;
      // First the conditional update; the second use is the "does the take exist" check.
      if (!updateChain) updateChain = chain(updateResult);
      const used = updateChain.calls.length > 0;
      return used ? chain(takeResult).b : updateChain.b;
    },
  }));
  updateChain = undefined as unknown as ReturnType<typeof chain>;
});

const save = (over: Record<string, unknown> = {}) =>
  updateSingerAttribution(TAKE, { expectedSingerProfileId: null, singerProfileId: null, singerName: 'Ana', singerEmail: ' ana@example.org ', ...over } as never);

describe('updateSingerAttribution (server action)', () => {
  it('updates only the caller\'s own take, and only while it still has the singer profile the dialog loaded', async () => {
    expect(await save()).toMatchObject({ success: true });
    expect(updateChain.calls).toEqual([
      ['update', [{ singer_profile_id: null, singer_name: 'Ana', singer_email: 'ana@example.org' }]],
      ['eq', ['id', TAKE]],
      ['eq', ['user_id', OWNER]],
      ['is', ['singer_profile_id', null]],
      ['select', ['id']],
    ]);
  });

  it('compares with the loaded profile when the dialog had one', async () => {
    await save({ expectedSingerProfileId: 'p-1', singerProfileId: null, singerName: null, singerEmail: null });
    expect(updateChain.calls).toContainEqual(['eq', ['singer_profile_id', 'p-1']]);
  });

  it('takes the caller from the verified session, never from the arguments', async () => {
    await save({ userId: 'someone-else', user_id: 'someone-else', p_user_id: 'someone-else' });
    const call = adminRpc.mock.calls.find(([fn]) => fn === 'fn_process_singer_invite')!;
    expect(call[1]).toEqual({ p_user_id: OWNER, p_recording_id: TAKE, p_can_send: false });
  });

  it('answers exactly the same for a stranger who was mailed and a member who was linked', async () => {
    process.env.SMTP_HOST = 'localhost';
    process.env.SITE_URL = 'https://songs.example.org';
    const answers: unknown[] = [];
    for (const outcome of [RESERVED, { outcome: 'linked' }]) {
      processResult = outcome;
      updateChain = undefined as unknown as ReturnType<typeof chain>;
      answers.push(await save());
    }
    expect(answers).toEqual([{ success: true }, { success: true }]);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  // #880: the owner is told that no mail went out, never why.
  it('says that no invitation was sent, in the same words for every cause', async () => {
    process.env.SMTP_HOST = 'localhost';
    process.env.SITE_URL = 'https://songs.example.org';
    const answers: unknown[] = [];
    for (const outcome of ['limit', 'suppressed', 'skipped', 'none']) {
      processResult = { outcome };
      updateChain = undefined as unknown as ReturnType<typeof chain>;
      answers.push(await save());
    }
    expect(answers).toEqual(Array(4).fill({ success: true, inviteNotSent: true }));
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('sends the invitation with the sign-up link of the configured site, to the reserved address', async () => {
    process.env.SMTP_HOST = 'localhost';
    process.env.SITE_URL = 'https://songs.example.org/';
    await save();
    expect(sendMail).toHaveBeenCalledTimes(1);
    const mail = sendMail.mock.calls[0][0] as { to: { name: string; address: string }; text: string };
    expect(mail.to).toEqual({ name: '', address: 'ana@example.org' });
    expect(mail.text).toContain('https://songs.example.org/auth/sign-up');
    expect(adminRpc).toHaveBeenCalledWith('fn_finish_singer_invite', { p_invitation_id: RESERVED.invitation_id, p_sent: true });
  });

  it('records no invitation when no mail server is configured', async () => {
    process.env.SITE_URL = 'https://songs.example.org';
    processResult = { outcome: 'skipped' };
    expect(await save()).toEqual({ success: true, inviteNotSent: true });
    expect(adminRpc).toHaveBeenCalledWith('fn_process_singer_invite', { p_user_id: OWNER, p_recording_id: TAKE, p_can_send: false });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('records no invitation in production without SITE_URL, and never trusts the Host header for the link', async () => {
    process.env = { ...process.env, NODE_ENV: 'production', SMTP_HOST: 'localhost' };
    headersGet.mockImplementation((n: string) => (n === 'host' ? 'evil.example' : null));
    processResult = { outcome: 'skipped' };
    await save();
    expect(adminRpc).toHaveBeenCalledWith('fn_process_singer_invite', { p_user_id: OWNER, p_recording_id: TAKE, p_can_send: false });
    expect(sendMail).not.toHaveBeenCalled();
  });

  // #880: a test server may count user+1@x and user+2@x as different addresses.
  it('counts + aliases separately only when the server is set to exactly "true"', async () => {
    const args = async (value?: string) => {
      adminRpc.mockClear();
      updateChain = undefined as unknown as ReturnType<typeof chain>;
      if (value === undefined) delete process.env.INVITE_PLUS_ALIASES_SEPARATELY;
      else process.env.INVITE_PLUS_ALIASES_SEPARATELY = value;
      await save({ separateAliases: true, p_separate_aliases: true });
      return adminRpc.mock.calls.find(([fn]) => fn === 'fn_process_singer_invite')![1];
    };
    expect(await args('true')).toEqual({ p_user_id: OWNER, p_recording_id: TAKE, p_can_send: false, p_separate_aliases: true });
    for (const value of [undefined, '', 'false', '1']) {
      expect(await args(value)).toEqual({ p_user_id: OWNER, p_recording_id: TAKE, p_can_send: false });
    }
  });

  // Story 4.6.12 (#892)
  it('saves whether the singer can listen, and ignores a value that is not a yes or a no', async () => {
    const stored = async (singerCanListen: unknown) => {
      updateChain = undefined as unknown as ReturnType<typeof chain>;
      await save({ singerCanListen });
      return (updateChain.calls[0][1][0] as Record<string, unknown>).singer_can_listen;
    };
    expect(await stored(true)).toBe(true);
    expect(await stored(false)).toBe(false);
    expect(await stored('yes')).toBeUndefined();
  });

  it('ends the share of this recording with this singer only', async () => {
    expect(await save({ singerProfileId: 'p-1', singerCanListen: false })).toEqual({ success: true });
    expect(shareChain.calls).toEqual([['delete', []], ['eq', ['recording_id', TAKE]], ['eq', ['shared_with_user_id', 'p-1']]]);
  });

  it('tells the owner when the singer is not invited because they cannot listen', async () => {
    processResult = { outcome: 'private' };
    expect(await save({ singerCanListen: false })).toEqual({ success: true, inviteNotSent: true, singerCannotListen: true });
  });

  it('refuses a request without a session', async () => {
    user = null;
    expect(await save()).toEqual({ success: false, error: 'Not authenticated' });
    expect(adminRpc).not.toHaveBeenCalled();
  });

  it('refuses a suspended account', async () => {
    suspended = true;
    expect(await save()).toEqual({ success: false, error: 'This account is suspended' });
    expect(updateChain).toBeUndefined();
    expect(adminRpc).not.toHaveBeenCalled();
  });

  it('tells the owner when the take was linked after the dialog loaded, and changes nothing', async () => {
    updateResult = { data: [], error: null };
    expect(await save()).toEqual({ success: false, error: 'The singer of this take changed in the meantime.' });
    expect(adminRpc).not.toHaveBeenCalled();
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('says "not found" for a take that is not the caller\'s', async () => {
    updateResult = { data: [], error: null };
    takeResult = { data: null, error: null };
    expect(await save()).toEqual({ success: false, error: 'Take not found.' });
  });

  it('treats arguments of the wrong type as an unknown take, not as a crash', async () => {
    expect(await updateSingerAttribution(undefined as never, undefined as never)).toEqual({ success: false, error: 'Take not found.' });
    expect(await updateSingerAttribution(TAKE, { expectedSingerProfileId: 5, singerProfileId: {}, singerName: 7, singerEmail: [] } as never)).toMatchObject({ success: true });
  });
});
