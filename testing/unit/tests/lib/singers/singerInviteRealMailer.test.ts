// Review of #842 (S1): what the REAL mailer reports against a fake SMTP server decides whether an invitation
// is recorded as failed (the address is free again) or left reserved (the address stays blocked 30 days).
// nodemailer reports command "CONN" also when the connection breaks AFTER the server accepted the whole
// message, so the command cannot tell "never reached" from "maybe delivered".
import net from 'node:net';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { saveSingerAttribution } from '@/lib/singers/singerInvite';
import { makeWorld, RESERVED, TAKE_ID } from '../../../../support/singerInviteWorld';

type Mode = 'hang' | 'close' | 'reset' | 'nogreeting' | 'rcpt5xx' | 'data5xx' | 'data4xx' | 'refused' | 'accept';

let server: net.Server | null = null;
const sockets = new Set<net.Socket>();

/** A minimal SMTP server. "hang", "close" and "reset" act after the message was received up to the final dot. */
async function startServer(mode: Mode): Promise<number> {
  server = net.createServer((c) => {
    sockets.add(c);
    c.on('close', () => sockets.delete(c));
    c.on('error', () => undefined);
    let inData = false;
    let buf = '';
    if (mode !== 'nogreeting') c.write('220 fake ESMTP\r\n');
    c.on('data', (chunk) => {
      buf += chunk;
      if (inData) {
        if (!buf.includes('\r\n.\r\n')) return;
        buf = '';
        if (mode === 'close') c.end();
        else if (mode === 'reset') c.resetAndDestroy();
        else if (mode === 'data5xx') c.write('554 refused\r\n');
        else if (mode === 'data4xx') c.write('451 try later\r\n');
        else if (mode === 'accept') c.write('250 queued\r\n');
        return;
      }
      let i: number;
      while ((i = buf.indexOf('\r\n')) >= 0) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 2);
        if (/^RCPT/i.test(line) && mode === 'rcpt5xx') c.write('550 no such user\r\n');
        else if (/^DATA/i.test(line)) {
          inData = true;
          c.write('354 go\r\n');
        } else c.write('250 ok\r\n');
      }
    });
  });
  await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
  return (server.address() as net.AddressInfo).port;
}

async function inviteVia(mode: Mode) {
  const port = mode === 'refused' ? 1 : await startServer(mode);
  process.env.SMTP_HOST = '127.0.0.1';
  process.env.SMTP_PORT = String(port);
  process.env.SMTP_TIMEOUT_MS = '500';
  vi.resetModules();
  const { sendMail } = await import('@/lib/notifications/mailer');
  const { world, deps } = makeWorld({ processResult: RESERVED });
  deps.sendMail = (mail) => sendMail(mail);
  deps.sendTimeoutMs = 20_000; // our own cap must not be what ends the wait
  const result = await saveSingerAttribution(deps, { recordingId: TAKE_ID, expectedSingerProfileId: null, singerProfileId: null, singerName: 'Ana', singerEmail: 'singer@example.org' });
  return { result, finishCalls: world.rpcCalls.filter((c) => c.fn === 'fn_finish_singer_invite') };
}

beforeEach(() => {
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;
});
afterEach(async () => {
  for (const s of sockets) s.destroy();
  await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
  server = null;
  delete process.env.SMTP_HOST;
  delete process.env.SMTP_PORT;
  delete process.env.SMTP_TIMEOUT_MS;
});

describe('the invitation against a real mailer and a fake SMTP server', () => {
  it.each(['hang', 'close', 'reset'] as const)(
    'leaves the record reserved when the connection %ss after the whole message was received',
    async (mode) => {
      const { result, finishCalls } = await inviteVia(mode);
      expect(result).toEqual({ success: true, invite: 'send_unclear', inviteNotSent: true });
      expect(finishCalls).toEqual([]);
    },
    30_000,
  );

  it('leaves the record reserved when the server never greets (a connect or greeting timeout cannot be told from a later one)', async () => {
    const { result, finishCalls } = await inviteVia('nogreeting');
    expect(result).toEqual({ success: true, invite: 'send_unclear', inviteNotSent: true });
    expect(finishCalls).toEqual([]);
  }, 30_000);

  it.each(['refused', 'rcpt5xx', 'data5xx', 'data4xx'] as const)('records the invitation as failed when %s (the server did not take the mail)', async (mode) => {
    const { result, finishCalls } = await inviteVia(mode);
    expect(result).toEqual({ success: true, invite: 'send_failed', inviteNotSent: true });
    expect(finishCalls).toEqual([{ fn: 'fn_finish_singer_invite', args: { p_invitation_id: RESERVED.invitation_id, p_sent: false } }]);
  }, 30_000);

  it('records the invitation as sent when the server accepts it', async () => {
    const { result, finishCalls } = await inviteVia('accept');
    expect(result).toEqual({ success: true, invite: 'sent', inviteNotSent: false });
    expect(finishCalls).toEqual([{ fn: 'fn_finish_singer_invite', args: { p_invitation_id: RESERVED.invitation_id, p_sent: true } }]);
  }, 30_000);
});
