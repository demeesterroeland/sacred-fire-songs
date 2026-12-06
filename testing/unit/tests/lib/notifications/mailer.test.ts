// Story 3.6.7 (#674): a mail server that does not answer must not hold a save up for minutes.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const createTransport = vi.fn();
vi.mock('nodemailer', () => ({ default: { createTransport: (o: unknown) => createTransport(o) } }));

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  createTransport.mockReturnValue({ sendMail: vi.fn().mockResolvedValue({}) });
});

describe('sendMail', () => {
  it('sends nothing and says so when no mail server is configured', async () => {
    delete process.env.SMTP_HOST;
    const { sendMail } = await import('@/lib/notifications/mailer');
    expect(await sendMail({ to: 'a@example.org', subject: 's', text: 't', html: 'h' })).toBe(false);
    expect(createTransport).not.toHaveBeenCalled();
  });

  it('gives up on connecting, on the greeting and on a silent connection within seconds, not minutes', async () => {
    process.env.SMTP_HOST = 'smtp.example.org';
    const { sendMail } = await import('@/lib/notifications/mailer');
    expect(await sendMail({ to: 'a@example.org', subject: 's', text: 't', html: 'h' })).toBe(true);
    const options = createTransport.mock.calls[0][0] as Record<string, number>;
    expect(options.connectionTimeout).toBeLessThanOrEqual(10_000);
    expect(options.greetingTimeout).toBeLessThanOrEqual(10_000);
    expect(options.socketTimeout).toBeLessThanOrEqual(20_000);
    expect(options.connectionTimeout).toBeGreaterThan(0);
  });

  it('hands an address object to the mail library untouched, so nothing in it is parsed as a recipient list', async () => {
    process.env.SMTP_HOST = 'smtp.example.org';
    const send = vi.fn().mockResolvedValue({});
    createTransport.mockReturnValue({ sendMail: send });
    const { sendMail } = await import('@/lib/notifications/mailer');
    await sendMail({ to: { name: '', address: 'a@example.org' }, subject: 's', text: 't', html: 'h' });
    expect(send.mock.calls[0][0].to).toEqual({ name: '', address: 'a@example.org' });
  });
});
