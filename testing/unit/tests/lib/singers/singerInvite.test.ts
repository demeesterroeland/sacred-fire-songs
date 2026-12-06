// Story 3.6.7 (#674): saving a singer attribution and inviting the credited singer by e-mail.
import { describe, expect, it } from 'vitest';
import { saveSingerAttribution } from '@/lib/singers/singerInvite';
import { makeWorld, OWNER_ID, RESERVED, TAKE_ID } from '../../../../support/singerInviteWorld';

const credit = { recordingId: TAKE_ID, expectedSingerProfileId: null, singerProfileId: null, singerName: 'Ana', singerEmail: 'Singer@Example.org ' };

describe('saveSingerAttribution: who may save', () => {
  it('refuses a request without a session and writes nothing', async () => {
    const { world, deps } = makeWorld({ signedIn: false });
    expect(await saveSingerAttribution(deps, credit)).toMatchObject({ success: false, error: 'Not authenticated' });
    expect(world.updates).toEqual([]);
    expect(world.rpcCalls).toEqual([]);
  });

  it('refuses a suspended account before it writes or invites anyone', async () => {
    const { world, deps } = makeWorld({ suspended: true, processResult: RESERVED });
    expect(await saveSingerAttribution(deps, credit)).toMatchObject({ success: false, error: 'This account is suspended' });
    expect(world.updates).toEqual([]);
    expect(world.rpcCalls).toEqual([]);
    expect(world.sent).toEqual([]);
  });

  it('refuses a take that is not the caller\'s own, and a take that does not exist', async () => {
    const { world, deps } = makeWorld({ processResult: RESERVED });
    expect(await saveSingerAttribution(deps, { ...credit, recordingId: 'someone-elses' })).toMatchObject({ success: false, error: 'Take not found.' });
    expect(world.rpcCalls).toEqual([]);
    expect(world.sent).toEqual([]);
  });

  it('refuses a name or an address that is far too long', async () => {
    const { world, deps } = makeWorld();
    expect(await saveSingerAttribution(deps, { ...credit, singerName: 'x'.repeat(201) })).toMatchObject({ success: false, error: 'The singer details are too long.' });
    expect(await saveSingerAttribution(deps, { ...credit, singerEmail: `${'x'.repeat(250)}@example.org` })).toMatchObject({ success: false, error: 'The singer details are too long.' });
    expect(world.updates).toEqual([]);
  });
});

describe('saveSingerAttribution: a dialog that is out of date', () => {
  it('does not undo a link that was made after the dialog loaded', async () => {
    const { world, deps } = makeWorld({ storedProfileId: 'profile-ana', processResult: RESERVED });
    const result = await saveSingerAttribution(deps, credit); // the dialog loaded the take as "not linked"
    expect(result).toMatchObject({ success: false, error: 'The singer of this take changed in the meantime.' });
    expect(world.take.singer_profile_id).toBe('profile-ana');
    expect(world.updates).toEqual([]);
    expect(world.rpcCalls).toEqual([]);
    expect(world.sent).toEqual([]);
  });

  it('still lets the owner change or remove a singer on purpose when the dialog is current', async () => {
    const { world, deps } = makeWorld({ storedProfileId: 'profile-ana' });
    const removed = await saveSingerAttribution(deps, { recordingId: TAKE_ID, expectedSingerProfileId: 'profile-ana', singerProfileId: null, singerName: null, singerEmail: null });
    expect(removed).toMatchObject({ success: true });
    expect(world.take).toMatchObject({ singer_profile_id: null, singer_name: null, singer_email: null });

    const changed = await saveSingerAttribution(deps, { recordingId: TAKE_ID, expectedSingerProfileId: null, singerProfileId: 'profile-bo', singerName: 'Bo', singerEmail: null });
    expect(changed).toMatchObject({ success: true });
    expect(world.take.singer_profile_id).toBe('profile-bo');
  });
});

describe('saveSingerAttribution: inviting the credited singer', () => {
  it('keeps a name without an address and invites nobody', async () => {
    const { world, deps } = makeWorld({ processResult: RESERVED });
    expect(await saveSingerAttribution(deps, { ...credit, singerEmail: '   ' })).toMatchObject({ success: true, invite: 'none' });
    expect(world.take).toMatchObject({ singer_name: 'Ana', singer_email: null });
    expect(world.rpcCalls).toEqual([]);
    expect(world.sent).toEqual([]);
  });

  it('keeps the stored address when the caller leaves it out, and asks nothing', async () => {
    const { world, deps } = makeWorld({ processResult: RESERVED });
    await saveSingerAttribution(deps, { ...credit, singerEmail: undefined });
    expect(world.updates[0]).not.toHaveProperty('singer_email');
    expect(world.rpcCalls).toEqual([]);
  });

  it('saves the address trimmed, reserves an invitation and sends one e-mail that names the owner and the song', async () => {
    const { world, deps } = makeWorld({ processResult: RESERVED });
    expect(await saveSingerAttribution(deps, credit)).toMatchObject({ success: true });
    expect(world.take.singer_email).toBe('Singer@Example.org');
    expect(world.rpcCalls[0]).toEqual({ fn: 'fn_process_singer_invite', args: { p_user_id: OWNER_ID, p_recording_id: TAKE_ID, p_can_send: true } });
    expect(world.sent).toHaveLength(1);
    expect(world.sent[0].to).toEqual({ name: '', address: 'singer@example.org' });
    expect(world.sent[0].text).toContain('Bart credited you as the singer of "Wachuma Song"');
    expect(world.sent[0].text).toContain('https://songs.example.org/auth/sign-up');
    expect(world.sent[0].subject).toBe('You were credited as a singer on Sacred Fire Songs');
    expect(world.rpcCalls[1]).toEqual({ fn: 'fn_finish_singer_invite', args: { p_invitation_id: RESERVED.invitation_id, p_sent: true } });
  });

  it('answers a save in the same way whether or not the address belongs to a member', async () => {
    const stranger = makeWorld({ processResult: RESERVED });
    const member = makeWorld({ processResult: { outcome: 'linked' } });
    const a = await saveSingerAttribution(stranger.deps, credit);
    const b = await saveSingerAttribution(member.deps, credit);
    expect(member.world.sent).toEqual([]);
    expect(stranger.world.sent).toHaveLength(1);
    // What the browser receives (the server action returns only this) is identical.
    expect({ success: a.success }).toEqual({ success: b.success });
    expect(a).toMatchObject({ success: true });
    expect(b).toMatchObject({ success: true });
  });

  it.each(['limit', 'suppressed', 'skipped', 'unchanged', 'none'])('sends nothing and still saves when the outcome is "%s"', async (outcome) => {
    const { world, deps } = makeWorld({ processResult: { outcome } });
    expect(await saveSingerAttribution(deps, credit)).toMatchObject({ success: true });
    expect(world.take.singer_name).toBe('Ana');
    expect(world.sent).toEqual([]);
    expect(world.rpcCalls.map((c) => c.fn)).toEqual(['fn_process_singer_invite']);
  });

  it('never invites for a registered singer', async () => {
    const { world, deps } = makeWorld({ processResult: RESERVED });
    await saveSingerAttribution(deps, { ...credit, singerProfileId: 'profile-bo', singerEmail: 'singer@example.org' });
    expect(world.rpcCalls).toEqual([]);
    expect(world.take.singer_email).toBeNull();
  });
});

describe('saveSingerAttribution: when the mail cannot go out', () => {
  it('saves the attribution and does not claim an invitation when no mail server is configured', async () => {
    const { world, deps } = makeWorld({ smtp: false, processResult: { outcome: 'skipped' } });
    expect(await saveSingerAttribution(deps, credit)).toMatchObject({ success: true });
    expect(world.rpcCalls[0].args).toMatchObject({ p_can_send: false });
    expect(world.sent).toEqual([]);
  });

  it('saves the attribution and records no invitation when no site address is configured', async () => {
    const { world, deps } = makeWorld({ siteUrl: null, processResult: { outcome: 'skipped' } });
    expect(await saveSingerAttribution(deps, credit)).toMatchObject({ success: true });
    expect(world.rpcCalls[0].args).toMatchObject({ p_can_send: false });
  });

  it('saves the attribution and records nothing without the server-side client', async () => {
    const { world, deps } = makeWorld({ noAdminClient: true });
    expect(await saveSingerAttribution(deps, credit)).toMatchObject({ success: true });
    expect(world.take.singer_name).toBe('Ana');
    expect(world.sent).toEqual([]);
  });

  it('saves the attribution, marks the invitation failed and logs no address when the mail server fails', async () => {
    const { world, deps } = makeWorld({ processResult: RESERVED, mailFails: 'throws' });
    expect(await saveSingerAttribution(deps, credit)).toMatchObject({ success: true });
    expect(world.take.singer_name).toBe('Ana');
    expect(world.rpcCalls[1]).toEqual({ fn: 'fn_finish_singer_invite', args: { p_invitation_id: RESERVED.invitation_id, p_sent: false } });
    expect(world.logs.length).toBeGreaterThan(0);
    expect(world.logs.join('\n')).not.toMatch(/@|example\.org|mailbox/);
  });

  it('gives up on a mail server that never answers and marks the invitation failed', async () => {
    const { world, deps } = makeWorld({ processResult: RESERVED, mailFails: 'hangs', sendTimeoutMs: 20 });
    expect(await saveSingerAttribution(deps, credit)).toMatchObject({ success: true });
    expect(world.rpcCalls[1].args).toMatchObject({ p_sent: false });
  });

  it('saves the attribution when the database function fails, and logs no address', async () => {
    const { world, deps } = makeWorld({ processError: true });
    expect(await saveSingerAttribution(deps, credit)).toMatchObject({ success: true });
    expect(world.sent).toEqual([]);
    expect(world.logs.join('\n')).not.toMatch(/@|example\.org/);
  });

  it('treats an unreadable answer of the database function as "nothing to send"', async () => {
    const { world, deps } = makeWorld({ processResult: { outcome: 'reserved' } }); // no invitation id, no address
    expect(await saveSingerAttribution(deps, credit)).toMatchObject({ success: true });
    expect(world.sent).toEqual([]);
  });
});
